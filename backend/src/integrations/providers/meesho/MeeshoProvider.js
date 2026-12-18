import { BaseProvider } from "../../core/BaseProvider.js";
import { ProviderError } from "../../core/errors.js";

const PROVIDER_ID = "meesho";
const MODES = new Set(["gst", "composition", "non_gst"]);

const str = (v) => (v == null ? "" : String(v).trim());

export class MeeshoProvider extends BaseProvider {
  static id = PROVIDER_ID;
  static displayName = "Meesho Supplier";
  static category = "marketplace";
  static description =
    "Meesho setup and operations guide with manual-assist mode while direct API publish access is pending.";
  static docsUrl = "https://supplier.meesho.com/how-it-works";
  static features = [
    "Seller onboarding checklist",
    "Manual catalog readiness validation",
    "Process guidance for listing and dispatch",
  ];
  static capabilities = {
    fetchOrders: false,
    publishProducts: true,
    updateInventory: false,
    updatePrice: false,
    confirmShipment: false,
  };

  credentialFields() {
    return [
      {
        key: "supplierEmail",
        label: "Supplier email",
        secret: false,
        required: true,
        help: "Email used to log in to supplier.meesho.com",
      },
      {
        key: "supplierMobile",
        label: "Supplier mobile",
        secret: false,
        required: true,
        help: "10-digit mobile used for OTP login",
      },
      {
        key: "gstMode",
        label: "Seller mode",
        secret: false,
        required: true,
        help: "Use gst, composition, or non_gst",
      },
      {
        key: "pickupState",
        label: "Pickup state",
        secret: false,
        required: true,
        help: "State from which your Meesho shipments are dispatched",
      },
      {
        key: "notes",
        label: "Operations notes",
        secret: false,
        required: false,
        help: "Optional internal note for your team",
      },
    ];
  }

  async testConnection(credentials) {
    const email = str(credentials?.supplierEmail).toLowerCase();
    const mobile = str(credentials?.supplierMobile);
    const gstMode = str(credentials?.gstMode).toLowerCase();
    const pickupState = str(credentials?.pickupState);

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      throw new ProviderError(
        "VALIDATION",
        "Enter a valid Meesho supplier email",
      );
    }
    if (!/^\d{10}$/.test(mobile)) {
      throw new ProviderError(
        "VALIDATION",
        "Enter the 10-digit Meesho supplier mobile number",
      );
    }
    if (!MODES.has(gstMode)) {
      throw new ProviderError(
        "VALIDATION",
        "Seller mode must be one of: gst, composition, non_gst",
      );
    }
    if (!pickupState) {
      throw new ProviderError("VALIDATION", "Pickup state is required");
    }

    return {
      ok: true,
      message:
        "Meesho setup saved. Manual-assist mode is active. Follow the Setup Guide to upload catalogs in Meesho Supplier Panel.",
    };
  }

  async publishProduct(_credentials, listing, _opts = {}) {
    throw new ProviderError(
      "UNSUPPORTED",
      "Direct API publishing to Meesho is not enabled in this environment yet.",
      {
        actionRequired:
          "Open Integrations > Meesho > Setup guide. Export product data from your catalog and upload it in Meesho Supplier Panel.",
        details: {
          provider: PROVIDER_ID,
          sku: listing?.sku || null,
        },
      },
    );
  }
}

export default new MeeshoProvider();
