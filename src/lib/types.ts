export type ListingPlanId =
  | "free_directory"
  | "business_listing"
  | "pay_per_item"
  | "starter"
  | "growth"
  | "featured_mall";

export type PaymentMethod = "EcoCash" | "InnBucks" | "Paynow Card / ZimSwitch" | "Bank Transfer";

export type UserRole = "buyer" | "seller" | "both" | "admin";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "dispatched"
  | "delivered"
  | "sent_to_whatsapp"
  | "contacted"
  | "completed";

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

export interface SavedMeter {
  id: string;
  label: string;
  provider: "ZESA / ZETDC" | "Harare Water" | "DStv" | "GOtv" | "Econet";
  accountNumber: string;
}

export interface EssentialReminder {
  id: string;
  title: string;
  category: "Electricity" | "Airtime" | "Internet" | "DStv" | "Water";
  dayOfMonth: number;
  enabled: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  activeMode: "buyer" | "seller";
  province: string;
  city: string;
  suburb: string;
  businessId?: string;
  savedProductIds: string[];
  savedBusinessIds: string[];
  savedMeters: SavedMeter[];
  reminders: EssentialReminder[];
  passwordHash: string;
  createdAt: string;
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
  lat?: number;
  lng?: number;
  deliveryAvailable?: boolean;
  pickupAvailable?: boolean;
  deliveryFeeUsd?: number;
  phone: string;
  secondaryPhone?: string;
  whatsappNumber: string; // digits only e.g. 263788723331
  email: string;
  website?: string;
  hours: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  verificationStatus?: "unverified" | "pending" | "verified";
  verificationDocRef?: string;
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
  images?: string[];
  inStock: boolean;
  stockCount?: number | null;
  deliveryAvailable?: boolean;
  collectionAvailable?: boolean;
  deliveryFeeUsd?: number;
  featured: boolean;
  sponsored?: boolean;
  views?: number;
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

export interface Review {
  id: string;
  businessId: string;
  productId?: string;
  userId?: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface InAppMessage {
  id: string;
  businessId: string;
  userId?: string;
  senderName: string;
  senderContact: string;
  senderRole: "buyer" | "seller";
  subject: string;
  body: string;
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
  buyerUserId?: string;
  type: "product_order" | "service_inquiry";
  customerName: string;
  customerPhone: string;
  deliveryLocation: string;
  fulfillmentMethod?: "delivery" | "pickup";
  notes: string;
  items: {
    id: string;
    title: string;
    quantity: number;
    priceUsd: number;
    quoteOnly?: boolean;
  }[];
  totalUsd: number;
  status: OrderStatus;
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
  users?: UserAccount[];
  businesses: Business[];
  products: Product[];
  services: Service[];
  reviews?: Review[];
  messages?: InAppMessage[];
  news: NewsArticle[];
  orders: OrderLead[];
  receipts: PaymentReceipt[];
  paymentIntents?: PaymentIntent[];
}
