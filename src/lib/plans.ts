import { ListingPlan, ListingPlanId } from "./types";

export const ZIG_RATE_PER_USD = 26.8;

export const ECOCASH_PAY_NUMBER = "0788723331";
export const ECOCASH_PAY_DISPLAY = "078 872 3331";
export const ECOCASH_PAY_NAME = "Print Circuit · 263 Mall";
export const ECOCASH_USSD_HREF = "tel:*151%23";

export const ZIM_PROVINCES = [
  "All provinces",
  "Harare",
  "Bulawayo",
  "Manicaland",
  "Mashonaland Central",
  "Mashonaland East",
  "Mashonaland West",
  "Masvingo",
  "Matabeleland North",
  "Matabeleland South",
  "Midlands",
] as const;

export const SELLER_TYPES = [
  "All seller types",
  "Mall Shop",
  "Registered Business",
  "Studio / Service Provider",
  "Wholesaler / Supplier",
  "Online-Only Seller",
] as const;

export const PRODUCT_CATEGORIES = [
  "All",
  "Printing & Stationery",
  "Signage & Apparel",
  "Electronics & Solar",
  "Food & Groceries",
  "Fashion & Lifestyle",
  "Home & Office",
] as const;

export const SERVICE_CATEGORIES = [
  "All",
  "Printing & Signage",
  "Branding & Design",
  "Web & Digital",
  "Solar & Electrical",
  "Logistics & Delivery",
  "Business & Legal",
] as const;

export const LISTING_PLANS: ListingPlan[] = [
  {
    id: "free_directory",
    name: "Business Directory",
    priceUsd: 0,
    billingCycle: "free",
    productQuota: 0,
    badge: "Directory Only",
    description: "List your business profile and services so Zimbabwean clients can find and WhatsApp you.",
    features: [
      "Public business profile & hours",
      "List services to get client inquiries",
      "Direct WhatsApp lead capture",
      "Pay $3/item whenever you want to list products",
    ],
  },
  {
    id: "business_listing",
    name: "Business Listing (EcoCash)",
    priceUsd: 5,
    billingCycle: "one-time",
    productQuota: 1,
    badge: "Quick List",
    description: "Pay $5 via EcoCash to 0788723331 to list your business, get verified, and publish your first product.",
    features: [
      "Verified 263 Mall Business Shop Card",
      "Includes 1 active product listing credit",
      "Unlimited service listings & WhatsApp leads",
      "Instant EcoCash activation (078 872 3331)",
    ],
  },
  {
    id: "pay_per_item",
    name: "Pay-Per-Product",
    priceUsd: 3,
    billingCycle: "one-time",
    productQuota: 1,
    badge: "Flexible",
    description: "Pay a once-off $3 listing fee per product — ideal for testing individual items.",
    features: [
      "Publishes 1 product immediately",
      "Zero commission on buyer WhatsApp orders",
      "60 days active in 263 Mall marketplace",
      "Instant EcoCash / InnBucks / Paynow receipt",
    ],
  },
  {
    id: "starter",
    name: "Starter Merchant",
    priceUsd: 12,
    billingCycle: "monthly",
    productQuota: 15,
    badge: "Most Popular",
    description: "For growing Zimbabwean shops selling a curated product catalog online.",
    features: [
      "Up to 15 active product listings",
      "Unlimited service listings",
      "WhatsApp order & client lead tracker",
      "263 Mall Merchant badge",
    ],
  },
  {
    id: "growth",
    name: "Growth Store",
    priceUsd: 28,
    billingCycle: "monthly",
    productQuota: 60,
    badge: "Best Value",
    description: "Priority marketplace visibility for high-volume retailers and distributors.",
    features: [
      "Up to 60 active product listings",
      "Priority placement in search results",
      "Verified Business badge",
      "Publish company updates in ZimBusiness News",
    ],
  },
  {
    id: "featured_mall",
    name: "Featured Mall Partner",
    priceUsd: 55,
    billingCycle: "monthly",
    productQuota: -1,
    badge: "Flagship",
    description: "Unlimited product listings and homepage spotlight placement across 263 Mall.",
    features: [
      "Unlimited active product listings",
      "Homepage Featured Anchor spotlight",
      "Verified Flagship badge",
      "Featured ZimBusiness News press coverage",
    ],
  },
];

export function getPlanById(id: ListingPlanId): ListingPlan {
  return LISTING_PLANS.find((p) => p.id === id) ?? LISTING_PLANS[0];
}

export function formatMoney(usdAmount: number, currency: "USD" | "ZiG"): string {
  if (currency === "ZiG") {
    const zig = Math.round(usdAmount * ZIG_RATE_PER_USD);
    return `ZiG ${zig.toLocaleString("en-US")}`;
  }
  return `$${usdAmount.toLocaleString("en-US", {
    minimumFractionDigits: usdAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildWhatsAppUrl(whatsappDigits: string, message: string): string {
  const cleanDigits = whatsappDigits.replace(/\D/g, "");
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}
