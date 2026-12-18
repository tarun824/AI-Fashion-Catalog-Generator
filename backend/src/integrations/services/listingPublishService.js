import mongoose from "mongoose";
import Product from "../../models/Product.js";
import { ProviderError } from "../core/errors.js";
import { updateApiContext } from "../logging/apiCallContext.js";
import {
  getProviderOrThrow,
  assertCapability,
  requireCredentials,
} from "./credentialStore.js";

const imageUrl = (gridFsId) => {
  const base = (process.env.PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
  if (!base) {
    console.warn(
      `[Integration:listing] PUBLIC_API_BASE_URL not set; image url is relative for gridFsId=${gridFsId}`,
    );
  }
  return `${base}/images/${gridFsId}`;
};

/**
 * Build a NormalizedListing from a Product document (lean or hydrated).
 * @returns {import("../core/schemas.js").NormalizedListing}
 */
export function buildNormalizedListing(product, overrides = {}) {
  const p =
    typeof product.toObject === "function" ? product.toObject() : product;

  let ids = [];
  if (Array.isArray(p.imageGallery) && p.imageGallery.length) {
    ids = [...p.imageGallery]
      .sort(
        (a, b) =>
          (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0) ||
          (a.order ?? 0) - (b.order ?? 0),
      )
      .map((g) => g.gridFsId)
      .filter(Boolean);
  } else if (p.images?.original?.gridFsId) {
    ids = [p.images.original.gridFsId];
  } else {
    console.warn(
      `[Integration:listing] product has no images productId=${p._id} sku=${p.sku}`,
    );
  }

  const variants = (p.variants || []).map((v) => ({
    size: v.size || "",
    color: v.color || "",
    sku: v.sku || "",
    stock: Number(v.stock) || 0,
  }));
  const stock = variants.reduce((sum, v) => sum + v.stock, 0);
  const amount = p.price?.amount ?? null;

  return {
    sku: p.sku,
    name: p.name,
    description: p.description?.full || "",
    mrp: p.price?.suggested ?? amount,
    sellingPrice: amount,
    currency: p.price?.currency || "INR",
    images: ids.map((id) => imageUrl(id)),
    attributes: {
      fabric: p.fabric || p.description?.parsed?.fabric || "",
      colors: p.colors?.names || [],
      occasion: p.occasion || p.description?.parsed?.occasion || "",
      workType: p.workType || "",
      borderType: p.borderType || "",
      blouseIncluded: !!p.blouseIncluded,
      weight: p.weight || "",
    },
    stock,
    variants,
    category: p.category || "",
    overrides: overrides || {},
  };
}

function upsertListing(product, channel, patch) {
  const idx = product.channelListings.findIndex((l) => l.channel === channel);
  if (idx === -1) {
    product.channelListings.push({ channel, ...patch });
  } else {
    Object.assign(product.channelListings[idx], patch);
  }
}

/**
 * Publish (or dry-run) products to a channel.
 * @param {{providerId:string, productIds:string[], dryRun?:boolean, ownerId?:any, overrides?:Object}} params
 * `overrides` may be keyed by productId ({[productId]: {...}}) or flat (applied to all).
 */
export async function publishToChannel({
  providerId,
  productIds,
  dryRun = false,
  ownerId,
  overrides = {},
}) {
  const provider = getProviderOrThrow(providerId);
  assertCapability(provider, "publishProducts");

  if (!Array.isArray(productIds) || productIds.length === 0) {
    throw new ProviderError(
      "VALIDATION",
      "productIds must be a non-empty array",
    );
  }
  const bad = productIds.filter((id) => !mongoose.Types.ObjectId.isValid(id));
  if (bad.length) {
    throw new ProviderError("VALIDATION", "Invalid productIds", {
      details: { invalid: bad },
    });
  }

  const { credentials } = await requireCredentials(providerId);
  const products = await Product.find({
    _id: { $in: productIds },
    deletedAt: null,
  });
  const found = new Set(products.map((p) => String(p._id)));

  const results = [];
  for (const id of productIds) {
    if (!found.has(String(id))) {
      console.warn(
        `[Integration:${providerId}] publish skipped productId=${id} reason=not found`,
      );
      results.push({
        productId: id,
        ok: false,
        status: "error",
        issues: ["Product not found"],
      });
    }
  }

  for (const product of products) {
    const pid = String(product._id);
    const perProduct = overrides?.[pid] ?? overrides ?? {};
    updateApiContext({ context: { productId: pid, sku: product.sku } });
    try {
      const listing = buildNormalizedListing(product, perProduct);
      const res = await provider.publishProduct(credentials, listing, {
        dryRun,
      });
      const issues = res?.issues || [];
      results.push({
        productId: pid,
        sku: product.sku,
        ok: true,
        dryRun,
        externalId: res?.externalId ?? null,
        status: res?.status,
        issues,
      });
      if (!dryRun) {
        upsertListing(product, providerId, {
          externalId: res?.externalId || "",
          externalSku: res?.externalSku || product.sku,
          status: ["draft", "submitted", "live", "error"].includes(res?.status)
            ? res.status
            : "submitted",
          issues,
          lastSyncedAt: new Date(),
        });
        await product.save();
      }
    } catch (err) {
      console.warn(
        `[Integration:${providerId}] publish failed productId=${pid} sku=${product.sku} type=${err.type || "ERROR"} reason=${err.message}`,
      );
      results.push({
        productId: pid,
        sku: product.sku,
        ok: false,
        status: "error",
        errorType: err.type || "UPSTREAM_ERROR",
        issues: [err.message],
      });
      if (!dryRun) {
        upsertListing(product, providerId, {
          status: "error",
          issues: [err.message],
          lastSyncedAt: new Date(),
        });
        await product
          .save()
          .catch((e) =>
            console.warn(
              `[Integration:${providerId}] could not persist error listing productId=${pid} reason=${e.message}`,
            ),
          );
      }
    }
  }

  void ownerId;
  return {
    dryRun,
    total: results.length,
    succeeded: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };
}

/**
 * Publish products to channels in priority order.
 *
 * Intended fast path:
 * - Run Flipkart first (often simpler for existing catalog-linked SKUs)
 * - Fallback to Amazon for products that fail on Flipkart
 * - Optionally stop per product after first success to reduce time/calls
 *
 * @param {{
 *   productIds:string[],
 *   channels?:string[],
 *   dryRun?:boolean,
 *   stopOnFirstSuccess?:boolean,
 *   ownerId?:any,
 *   overridesByChannel?:Record<string, any>
 * }} params
 */
export async function publishByPriority({
  productIds,
  channels = ["flipkart", "amazon", "meesho"],
  dryRun = false,
  stopOnFirstSuccess = true,
  ownerId,
  overridesByChannel = {},
}) {
  if (!Array.isArray(productIds) || productIds.length === 0) {
    throw new ProviderError(
      "VALIDATION",
      "productIds must be a non-empty array",
    );
  }

  const queue = [
    ...new Set(
      (channels || []).map((c) => String(c || "").trim()).filter(Boolean),
    ),
  ];
  if (!queue.length) {
    throw new ProviderError(
      "VALIDATION",
      "channels must contain at least one provider id",
    );
  }

  const winners = new Map(); // productId -> providerId
  const channelRuns = [];
  const startedAt = Date.now();

  for (const providerId of queue) {
    let currentProductIds = productIds;
    if (!dryRun && stopOnFirstSuccess) {
      currentProductIds = productIds.filter((id) => !winners.has(String(id)));
      if (!currentProductIds.length) break;
    }

    try {
      const out = await publishToChannel({
        providerId,
        productIds: currentProductIds,
        dryRun,
        ownerId,
        overrides: overridesByChannel?.[providerId] || {},
      });

      if (!dryRun && stopOnFirstSuccess) {
        for (const row of out.results || []) {
          if (row?.ok && !winners.has(String(row.productId))) {
            winners.set(String(row.productId), providerId);
          }
        }
      }

      channelRuns.push({
        providerId,
        ok: true,
        ...out,
      });
    } catch (err) {
      channelRuns.push({
        providerId,
        ok: false,
        error: err.message,
        errorType: err.type || "UPSTREAM_ERROR",
        actionRequired: err.actionRequired,
      });
    }
  }

  const productSummary = productIds.map((id) => {
    const sid = String(id);
    const winner = winners.get(sid) || null;
    return {
      productId: sid,
      publishedOn: winner,
      published: !!winner,
    };
  });

  const published = productSummary.filter((p) => p.published).length;
  const unresolved = productSummary.length - published;

  return {
    dryRun,
    channelsTried: queue,
    stopOnFirstSuccess: !!stopOnFirstSuccess,
    totalProducts: productIds.length,
    published,
    unresolved,
    productSummary,
    channelRuns,
    durationMs: Date.now() - startedAt,
  };
}

export default { buildNormalizedListing, publishToChannel, publishByPriority };
