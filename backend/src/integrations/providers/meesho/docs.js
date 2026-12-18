export default {
  providerId: "meesho",
  title: "Meesho Supplier",
  tagline:
    "Set up Meesho seller operations from this app and follow a guided manual-assist flow for listing and dispatch.",
  overview:
    "This integration is built for operational readiness first. You can capture seller setup details, validate readiness, and follow a guided process for catalog upload, shipping and tracking in Meesho Supplier Panel. Direct API publishing is not enabled in this environment yet.",
  lastVerified: "2026-10-21",

  howItWorks: [
    {
      title: "1. Save seller profile",
      body: "Add supplier email, mobile, GST mode and pickup state in Integrations > Meesho.",
    },
    {
      title: "2. Validate readiness",
      body: "Run Test connection to validate your setup values and activate manual-assist mode.",
    },
    {
      title: "3. Prepare product catalog",
      body: "Ensure each product has images, price, size/variant details, and compliant category attributes.",
    },
    {
      title: "4. Upload in Meesho panel",
      body: "Use Meesho Supplier Panel to upload single or bulk catalogs, then track listing approvals.",
    },
    {
      title: "5. Dispatch and settlement",
      body: "Accept orders, print labels, hand over parcels, and monitor 7-day payment cycle from delivery.",
    },
  ],

  capabilities: [
    {
      label: "Seller setup profile",
      button: "Connect / Edit credentials",
      description:
        "Stores operational seller details and validates readiness for Meesho operations.",
    },
    {
      label: "Readiness validation",
      button: "Test connection",
      description:
        "Checks email, mobile, GST mode and pickup state to prevent incomplete onboarding.",
    },
    {
      label: "Guided setup",
      button: "Setup guide",
      description:
        "Provides step-by-step actions with exact source locations for business details.",
    },
  ],

  limitations: [
    "Direct API publishing to Meesho is not enabled in this environment yet.",
    "Order import and tracking push are not automated for Meesho yet.",
    "Catalog approval timing and rejection rules are controlled by Meesho and may vary by category.",
    "Shipping and return charges vary by slab and must be verified in Supplier Panel before scaling.",
    "Non-GST sellers are typically restricted to intra-state delivery scope.",
  ],

  prerequisites: [
    {
      text: "Active Meesho supplier account",
      link: "https://supplier.meesho.com/",
    },
    {
      text: "Bank account for settlement and COD payouts",
      link: "https://supplier.meesho.com/how-it-works",
    },
    {
      text: "GSTIN or Enrolment ID/UIN based on seller type",
      link: "https://supplier.meesho.com/dont-have-gst",
    },
    {
      text: "Ready product content: images, price, variants, and category metadata",
      link: "https://supplier.meesho.com/learning-hub/",
    },
  ],

  setup: [
    {
      title: "1. Register supplier account",
      steps: [
        "Open Meesho supplier signup and register with mobile and email.",
        "Complete seller profile with store name and pickup address.",
        "Choose GST mode based on your business registration.",
      ],
      link: "https://supplier.meesho.com/how-it-works",
    },
    {
      title: "2. Save Meesho profile in this app",
      steps: [
        "Go to Integrations > Meesho Supplier and open Connect.",
        "Enter supplier email, mobile, seller mode and pickup state.",
        "Save credentials.",
      ],
      note: "This enables internal readiness tracking for your team.",
    },
    {
      title: "3. Validate setup",
      steps: [
        "Click Test connection.",
        "Fix any validation errors shown by the app.",
        "Keep setup status in Connected before catalog work starts.",
      ],
    },
    {
      title: "4. Build first catalog batch",
      steps: [
        "Prepare 20-30 products with clear images and accurate size/variant data.",
        "Verify prices include margin buffer for shipping and returns.",
        "Upload in Meesho Supplier Panel and monitor approval outcomes.",
      ],
      link: "https://supplier.meesho.com/how-it-works",
      note: "Start with pilot SKUs first, then scale after quality checks.",
    },
    {
      title: "5. Run dispatch workflow",
      steps: [
        "Accept new orders in Supplier Panel.",
        "Download label and manifest.",
        "Pack and hand over to logistics partner within SLA.",
        "Track returns and RTO details daily in Supplier Panel.",
      ],
      link: "https://supplier.meesho.com/shipping",
    },
  ],

  fields: {
    supplierEmail: {
      label: "Supplier email",
      summary: "Primary email used to sign in to Meesho Supplier Panel.",
      whereToFind: [
        "Use the same email used during supplier registration.",
        "If changed recently, use the updated login email from Supplier Panel profile.",
      ],
      example: "seller-demo@example.com",
      format: "Valid email address",
      link: "https://supplier.meesho.com/",
      tips: [
        "Use a monitored operations email.",
        "Avoid personal inboxes for team-managed stores.",
      ],
      required: true,
    },
    supplierMobile: {
      label: "Supplier mobile",
      summary:
        "10-digit mobile number used for OTP login and support verification.",
      whereToFind: [
        "Use the mobile number linked to supplier login.",
        "Confirm this in your Supplier Panel account profile.",
      ],
      example: "9876543210",
      format: "10 digits, no country code",
      link: "https://supplier.meesho.com/",
      tips: ["Keep this number active for OTP and account recovery."],
      required: true,
    },
    gstMode: {
      label: "Seller mode",
      summary: "Registration type used for Meesho operations.",
      whereToFind: [
        "Select gst for regular GST sellers.",
        "Select composition for composition GST sellers.",
        "Select non_gst when using Enrolment ID/UIN path.",
      ],
      example: "gst",
      format: "One of: gst, composition, non_gst",
      link: "https://supplier.meesho.com/dont-have-gst",
      tips: ["Delivery scope and compliance obligations differ by mode."],
      warning:
        "Wrong seller mode can create tax and fulfillment mismatches later.",
      required: true,
    },
    pickupState: {
      label: "Pickup state",
      summary: "State from where orders are dispatched.",
      whereToFind: [
        "Use your active pickup address state from Supplier Panel.",
        "If multiple warehouses exist, use your primary dispatch state.",
      ],
      example: "Maharashtra",
      format: "State name in plain text",
      link: "https://supplier.meesho.com/how-it-works",
      tips: [
        "For non_gst mode, ensure this matches your allowed delivery scope.",
      ],
      required: true,
    },
    notes: {
      label: "Operations notes",
      summary: "Optional internal note for catalog or dispatch teams.",
      whereToFind: [
        "Use this for runbook references, owner names, or support ticket ids.",
      ],
      example: "Pilot batch owner: Priya, margin floor 24%",
      format: "Free text",
      link: "https://supplier.meesho.com/learning-hub/",
      tips: ["Keep notes concise and action-oriented."],
      required: false,
    },
  },

  security: [
    "Meesho profile fields saved here are encrypted at rest using the same integration credential store.",
    "No OTPs or passwords are stored in this app.",
    "Only authorized admins should edit supplier profile values.",
    "If account ownership changes, update email/mobile immediately and re-run Test connection.",
  ],

  usage: [
    {
      title: "Daily listing operations",
      steps: [
        "Create or update product data in this app first.",
        "Ensure SKU, price, and variant completeness before upload.",
        "Upload catalogs in Meesho Supplier Panel.",
        "Track rejections and update product data for re-upload.",
      ],
    },
    {
      title: "Daily order operations",
      steps: [
        "Accept new orders in Supplier Panel.",
        "Download labels and manifests.",
        "Dispatch parcels within SLA window.",
        "Track returns/RTO and adjust stock and pricing decisions.",
      ],
    },
  ],

  troubleshooting: [
    {
      problem: "Test connection says invalid supplier email",
      cause: "Email is empty or not in a valid format.",
      fix: "Enter a valid login email used in supplier account and test again.",
    },
    {
      problem: "Test connection says mobile must be 10 digits",
      cause: "Country code or non-digit characters were entered.",
      fix: "Use only 10 digits without +91 and save again.",
    },
    {
      problem: "Seller mode validation failed",
      cause: "Unsupported mode value entered.",
      fix: "Use one of gst, composition, non_gst.",
    },
    {
      problem: "Products get rejected after Meesho upload",
      cause:
        "Category attributes, pricing, images, or compliance fields are incomplete.",
      fix: "Review rejection reason in Supplier Panel, update product data, and re-upload.",
    },
    {
      problem: "Low order conversion after listing",
      cause: "Weak images, pricing mismatch, or limited catalog depth.",
      fix: "Improve image quality, verify competitive pricing, and increase relevant catalog variants.",
    },
    {
      problem: "Unexpected margin drop",
      cause:
        "Shipping/return impact was not included in per-SKU pricing model.",
      fix: "Recalculate SKU margin with shipping GST and return assumptions before scaling.",
    },
  ],

  glossary: [
    {
      term: "Supplier Panel",
      meaning:
        "Meesho seller dashboard for listing, order, and payment operations.",
    },
    {
      term: "RTO",
      meaning:
        "Return to Origin when a shipment is undelivered and returned to seller.",
    },
    {
      term: "NDD",
      meaning: "Next Day Dispatch program for faster order handover timelines.",
    },
    {
      term: "GST Mode",
      meaning:
        "Seller registration category such as gst, composition, or non_gst.",
    },
  ],

  links: [
    { label: "Meesho Supplier home", url: "https://supplier.meesho.com/" },
    {
      label: "How it works",
      url: "https://supplier.meesho.com/how-it-works",
    },
    {
      label: "Pricing and commission",
      url: "https://supplier.meesho.com/pricing",
    },
    {
      label: "Shipping and returns",
      url: "https://supplier.meesho.com/shipping",
    },
    {
      label: "No-GST seller information",
      url: "https://supplier.meesho.com/dont-have-gst",
    },
    {
      label: "Learning hub",
      url: "https://supplier.meesho.com/learning-hub/",
    },
  ],

  unverified: [
    "Direct marketplace API availability for Meesho accounts can vary by partnership/program access.",
    "Per-slab shipping rates are not publicly detailed on generic landing pages and must be verified in Supplier Panel.",
    "Automated tracking push API coverage for all seller account types should be confirmed with Meesho partner support.",
  ],
};
