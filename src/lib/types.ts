export type ListingPlanId =
  | "free_directory"
  | "business_listing"
  | "pay_per_item"
  | "starter"
  | "growth"
  | "featured_mall";

export type PaymentMethod = "EcoCash" | "InnBucks" | "Paynow Card / ZimSwitch" | "Bank Transfer";

export interface ListingPlan {
  id: ListingPlanId;
  name: string;
  priceUsd: number;
  billingCycle: "one-time" | "monthly" | "free";
  productQuota: number; // -1 for unlimited
  badge: string;
  description: string;
  features: string[];
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  sellerType:
    | "Mall Shop"
    | "Registered Business"
    | "Wholesaler / Supplier"
    | "Studio / Service Provider"
    | "Online-Only Seller";
  province: string;
  city: string;
  suburb: string;
  address: string;
  phone: string;
  secondaryPhone?: string;
  whatsappNumber: string; // digits only e.g. 263788723331
  email: string;
  website?: string;
  hours: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  featured: boolean;
  planId: ListingPlanId;
  planExpiresAt?: string;
  paidProductCredits: number;
  logoInitials: string;
  accentColor: string;
  bannerGradient: string;
  coverImage?: string;
  passwordHash: string;
  createdAt: string;
}

export interface Product {
  id: string;
  businessId: string;
  title: string;
  category: string;
  description: string;
  priceUsd: number;
  unitLabel: string;
  quoteOnly: boolean;
  turnaround: string;
  image: string;
  inStock: boolean;
  featured: boolean;
  listingStatus: "active" | "pending_payment";
  paidReceiptId?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  businessId: string;
  title: string;
  category: string;
  description: string;
  startingPriceUsd: number | null;
  turnaround: string;
  highlights: string[];
  active: boolean;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  category: "Market Pulse" | "SME Spotlight" | "Tech & Commerce" | "Policy & Finance";
  summary: string;
  content: string[];
  author: string;
  businessId?: string;
  image: string;
  publishedAt: string;
  readMinutes: number;
  featured: boolean;
}

export interface OrderLead {
  id: string;
  businessId: string;
  type: "product_order" | "service_inquiry";
  customerName: string;
  customerPhone: string;
  deliveryLocation: string;
  notes: string;
  items: {
    id: string;
    title: string;
    quantity: number;
    priceUsd: number;
    quoteOnly?: boolean;
  }[];
  totalUsd: number;
  status: "sent_to_whatsapp" | "contacted" | "completed";
  createdAt: string;
}

export interface PaymentReceipt {
  id: string;
  businessId: string;
  planId: ListingPlanId;
  productId?: string;
  amountUsd: number;
  method: PaymentMethod;
  payerAccount: string;
  reference: string;
  status: "paid";
  createdAt: string;
}

export interface PaymentIntent {
  id: string;
  businessId: string;
  planId: ListingPlanId;
  productId?: string;
  amountUsd: number;
  phone: string;
  reference: string;
  pollUrl?: string;
  instructions?: string;
  mode: "paynow_live" | "sandbox_demo";
  status: "pending" | "paid" | "failed" | "cancelled";
  receiptId?: string;
  createdAt: string;
}

export interface ZimMallDB {
  businesses: Business[];
  products: Product[];
  services: Service[];
  news: NewsArticle[];
  orders: OrderLead[];
  receipts: PaymentReceipt[];
  paymentIntents?: PaymentIntent[];
}
