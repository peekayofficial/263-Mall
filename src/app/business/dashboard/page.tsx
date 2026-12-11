"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Eye,
  LogOut,
  MessageCircle,
  MessageSquare,
  Newspaper,
  Package,
  Plus,
  Receipt,
  Settings,
  Trash2,
  Wrench,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { PayListingModal } from "@/components/PayListingModal";
import {
  buildWhatsAppUrl,
  getPlanById,
  LISTING_PLANS,
  PRODUCT_CATEGORIES,
  SERVICE_CATEGORIES,
} from "@/lib/plans";
import {
  Business,
  InAppMessage,
  ListingPlanId,
  NewsArticle,
  OrderLead,
  OrderStatus,
  PaymentReceipt,
  Product,
  Service,
} from "@/lib/types";

type DashTab = "leads" | "messages" | "products" | "services" | "billing" | "profile";

interface DashboardPayload {
  business: Omit<Business, "passwordHash">;
  products: Product[];
  services: Service[];
  orders: OrderLead[];
  receipts: PaymentReceipt[];
  news: NewsArticle[];
  messages: InAppMessage[];
  analytics: {
    realSalesUsd: number;
    totalProductViews: number;
    activeProducts: number;
    totalOrders: number;
  };
}

export default function BusinessDashboardPage() {
  const router = useRouter();
  const { refreshSession } = useApp();

  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<DashTab>("leads");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Pay Modal State
  const [payOpen, setPayOpen] = useState(false);
  const [payDefaultPlan, setPayDefaultPlan] = useState<ListingPlanId>("pay_per_item");
  const [pendingProduct, setPendingProduct] = useState<{ id?: string; title?: string }>({});

  // New Product Form
  const [prodTitle, setProdTitle] = useState("");
  const [prodCategory, setProdCategory] = useState<string>("Printing & Stationery");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("25");
  const [prodUnit, setProdUnit] = useState("Unit");
  const [prodTurnaround, setProdTurnaround] = useState("2–3 working days");
  const [prodDeliveryFee, setProdDeliveryFee] = useState("0");
  const [prodStockCount, setProdStockCount] = useState("");
  const [prodImagesText, setProdImagesText] = useState("");
  const [prodQuoteOnly, setProdQuoteOnly] = useState(false);

  // New Service Form
  const [srvTitle, setSrvTitle] = useState("");
  const [srvCategory, setSrvCategory] = useState<string>("Printing & Signage");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvPrice, setSrvPrice] = useState("");
  const [srvTurnaround, setSrvTurnaround] = useState("2–5 working days");

  // Profile Form
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [hours, setHours] = useState("");
  const [website, setWebsite] = useState("");
  const [verificationDocRef, setVerificationDocRef] = useState("");

  // News Form
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsBody, setNewsBody] = useState("");

  const loadDashboard = async () => {
    try {
      const res = await fetch("/api/business/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/business/signin");
        return;
      }
      if (!res.ok) throw new Error("Failed to load");
      const payload = (await res.json()) as DashboardPayload;
      setData(payload);
      setTagline(payload.business.tagline);
      setDescription(payload.business.description);
      setAddress(payload.business.address);
      setSuburb(payload.business.suburb);
      setCity(payload.business.city);
      setPhone(payload.business.phone);
      setWhatsappNumber(payload.business.whatsappNumber);
      setHours(payload.business.hours);
      setWebsite(payload.business.website || "");
      setVerificationDocRef(payload.business.verificationDocRef || "");
    } catch {
      setError("Could not load merchant dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/business/dashboard", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/business/signin");
          return;
        }
        if (!res.ok) throw new Error("Failed to load");
        const payload = (await res.json()) as DashboardPayload;
        if (!active) return;
        setData(payload);
        setTagline(payload.business.tagline);
        setDescription(payload.business.description);
        setAddress(payload.business.address);
        setSuburb(payload.business.suburb);
        setCity(payload.business.city);
        setPhone(payload.business.phone);
        setWhatsappNumber(payload.business.whatsappNumber);
        setHours(payload.business.hours);
        setWebsite(payload.business.website || "");
        setVerificationDocRef(payload.business.verificationDocRef || "");
      } catch {
        if (active) setError("Could not load merchant dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [router]);

  const handleSignOut = async () => {
    await fetch("/api/auth/me", { method: "POST" });
    await refreshSession();
    router.push("/business/signin");
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch("/api/business/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, orderStatus: status }),
    });
    if (res.ok && data) {
      setData({
        ...data,
        orders: data.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
      });
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const images = prodImagesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: prodTitle,
        category: prodCategory,
        description: prodDesc,
        priceUsd: Number(prodPrice),
        unitLabel: prodUnit,
        turnaround: prodTurnaround,
        deliveryFeeUsd: Number(prodDeliveryFee || 0),
        stockCount: prodStockCount ? Number(prodStockCount) : null,
        images,
        quoteOnly: prodQuoteOnly,
      }),
    });
    const resData = (await res.json()) as {
      error?: string;
      product?: Product;
      requiresPayment?: boolean;
    };
    if (!res.ok || !resData.product) {
      setError(resData.error || "Could not add product.");
      return;
    }

    setProdTitle("");
    setProdDesc("");
    setProdImagesText("");
    await loadDashboard();

    if (resData.requiresPayment) {
      setPendingProduct({ id: resData.product.id, title: resData.product.title });
      setPayDefaultPlan("pay_per_item");
      setPayOpen(true);
      setNotice("Product saved as pending — complete the $3 listing fee or choose a plan to publish it.");
    } else {
      setNotice(`"${resData.product.title}" is now live in the 263 Mall marketplace!`);
    }
  };

  const handleToggleStock = async (prod: Product) => {
    await fetch(`/api/products/${prod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !prod.inStock }),
    });
    await loadDashboard();
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await loadDashboard();
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: srvTitle,
        category: srvCategory,
        description: srvDesc,
        startingPriceUsd: srvPrice ? Number(srvPrice) : null,
        turnaround: srvTurnaround,
      }),
    });
    const resData = (await res.json()) as { error?: string; service?: Service };
    if (!res.ok || !resData.service) {
      setError(resData.error || "Could not add service.");
      return;
    }
    setSrvTitle("");
    setSrvDesc("");
    setSrvPrice("");
    setNotice(`Service "${resData.service.title}" published to attract clients!`);
    await loadDashboard();
  };

  const handleDeleteService = async (id: string) => {
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    await loadDashboard();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/business/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tagline,
        description,
        address,
        suburb,
        city,
        phone,
        whatsappNumber,
        hours,
        website,
        verificationDocRef,
      }),
    });
    if (!res.ok) {
      setError("Failed to update profile.");
      return;
    }
    setNotice("Business profile updated.");
    await loadDashboard();
    await refreshSession();
  };

  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newsTitle,
        category: "SME Spotlight",
        summary: newsSummary,
        bodyText: newsBody,
      }),
    });
    const resData = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(resData.error || "Failed to publish news.");
      return;
    }
    setNewsTitle("");
    setNewsSummary("");
    setNewsBody("");
    setNotice("Update published to ZimBusiness News!");
    await loadDashboard();
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex-1 p-12 text-center text-sm font-semibold text-[#5b516a]">
          Loading seller dashboard...
        </div>
        <Footer />
      </div>
    );
  }

  const { business, products, services, orders, receipts, messages, analytics } = data;
  const plan = getPlanById(business.planId);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Merchant Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e6e0ee] bg-white p-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white"
              style={{ backgroundColor: business.accentColor }}
            >
              {business.logoInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-[#1a0b2e] sm:text-2xl">
                  {business.name}
                </h1>
                {business.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#15803d]/10 px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    <span>Verified</span>
                  </span>
                )}
                <span className="rounded-full bg-[#3b0a66] px-2.5 py-0.5 text-xs font-bold text-[#f5a623]">
                  {plan.name}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#5b516a]">
                {business.suburb}, {business.city} ·{" "}
                {plan.productQuota === -1
                  ? "Unlimited product quota"
                  : `${business.paidProductCredits} paid product credit(s)`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/businesses/${business.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e0ee] px-4 py-2 text-xs font-bold text-[#1a0b2e] hover:border-[#3b0a66]"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setPendingProduct({});
                setPayDefaultPlan("business_listing");
                setPayOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f5a623] px-4 py-2 text-xs font-extrabold text-[#1a0b2e] hover:bg-[#df9011]"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Pay Listing Fee</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e0ee] px-3.5 py-2 text-xs font-bold text-[#5b516a] hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Real Seller Analytics Row (Computed Strictly from DB Records) */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#e6e0ee] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
              <BarChart3 className="h-3.5 w-3.5 text-[#3b0a66]" />
              <span>Order Volume</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-black text-[#1a0b2e]">
              ${analytics.realSalesUsd.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6e0ee] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
              <Package className="h-3.5 w-3.5 text-[#3b0a66]" />
              <span>Active Products</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-black text-[#1a0b2e]">
              {analytics.activeProducts}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6e0ee] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
              <MessageCircle className="h-3.5 w-3.5 text-[#15803d]" />
              <span>Orders &amp; Leads</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-black text-[#1a0b2e]">
              {analytics.totalOrders}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e6e0ee] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
              <Eye className="h-3.5 w-3.5 text-[#f5a623]" />
              <span>Product Views</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-black text-[#1a0b2e]">
              {analytics.totalProductViews}
            </p>
          </div>
        </div>

        {notice && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#15803d]/30 bg-[#15803d]/10 px-4 py-3 text-xs font-bold text-[#15803d]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#e6e0ee] pb-3">
          {(
            [
              { id: "leads", label: `Orders (${orders.length})`, icon: MessageCircle },
              { id: "messages", label: `In-App Inbox (${messages.length})`, icon: MessageSquare },
              { id: "products", label: `Inventory (${products.length})`, icon: Package },
              { id: "services", label: `Services (${services.length})`, icon: Wrench },
              { id: "billing", label: `Plans & Receipts`, icon: Receipt },
              { id: "profile", label: `Storefront & News`, icon: Settings },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                tab === id
                  ? "bg-[#3b0a66] text-white"
                  : "border border-[#e6e0ee] bg-white text-[#5b516a] hover:text-[#1a0b2e]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Orders & Tracking */}
        {tab === "leads" && (
          <section className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-[#e6e0ee] bg-white p-10 text-center text-sm text-[#5b516a]">
                No orders or inquiries received yet.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e6e0ee] bg-white p-5 md:flex-row md:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#3b0a66]">{ord.id}</span>
                      <span className="rounded-full border border-[#e6e0ee] bg-[#faf9fc] px-2.5 py-0.5 text-[11px] font-bold text-[#5b516a]">
                        {ord.type === "service_inquiry" ? "Service Inquiry" : "Product Order"}
                      </span>
                      <span className="text-xs text-[#5b516a]">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-base font-extrabold text-[#1a0b2e]">
                      {ord.customerName} · {ord.customerPhone}
                    </p>
                    <p className="text-xs text-[#5b516a]">Location: {ord.deliveryLocation}</p>
                    <ul className="mt-1 space-y-0.5 text-xs font-medium text-[#2c1f3d]">
                      {ord.items.map((item, idx) => (
                        <li key={idx}>
                          • {item.title} ×{item.quantity}{" "}
                          {item.quoteOnly
                            ? "(Quote)"
                            : `($${(item.priceUsd * item.quantity).toFixed(2)})`}
                        </li>
                      ))}
                    </ul>
                    {ord.notes && (
                      <p className="text-xs italic text-[#5b516a]">Notes: &ldquo;{ord.notes}&rdquo;</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={ord.status}
                      onChange={(e) => handleOrderStatus(ord.id, e.target.value as OrderStatus)}
                      className="rounded-lg border border-[#e6e0ee] bg-[#faf9fc] px-3 py-2 text-xs font-bold text-[#1a0b2e]"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                    </select>
                    <a
                      href={buildWhatsAppUrl(
                        ord.customerPhone,
                        `Hello ${ord.customerName}, update from ${business.name} on your 263 Mall order (${ord.id}).`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp Buyer</span>
                    </a>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* Tab: In-App Messages */}
        {tab === "messages" && (
          <section className="mt-6 space-y-3">
            {messages.length === 0 ? (
              <div className="rounded-2xl border border-[#e6e0ee] bg-white p-8 text-center text-sm text-[#5b516a]">
                No in-app buyer messages yet.
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="rounded-2xl border border-[#e6e0ee] bg-white p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#1a0b2e]">
                      {m.senderName} ({m.senderContact})
                    </span>
                    <span className="text-[#64748b]">{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#3f3350]">{m.body}</p>
                </div>
              ))
            )}
          </section>
        )}

        {/* Tab 2: Paid Products & Inventory */}
        {tab === "products" && (
          <section className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#e6e0ee] bg-white p-6 lg:col-span-5">
              <h2 className="text-base font-extrabold text-[#1a0b2e]">Add Product to Inventory</h2>
              <form onSubmit={handleCreateProduct} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Product name *"
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] bg-white px-3 py-2 text-sm"
                >
                  {PRODUCT_CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required={!prodQuoteOnly}
                    placeholder="Price (USD)"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Unit (e.g. 250 pack)"
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="0"
                    placeholder="Delivery fee USD"
                    value={prodDeliveryFee}
                    onChange={(e) => setProdDeliveryFee(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Stock qty (optional)"
                    value={prodStockCount}
                    onChange={(e) => setProdStockCount(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Image URLs (comma-separated, optional)"
                  value={prodImagesText}
                  onChange={(e) => setProdImagesText(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Turnaround (e.g. 2–3 working days)"
                  value={prodTurnaround}
                  onChange={(e) => setProdTurnaround(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-semibold text-[#5b516a]">
                  <input
                    type="checkbox"
                    checked={prodQuoteOnly}
                    onChange={(e) => setProdQuoteOnly(e.target.checked)}
                  />
                  <span>Quote-based / bulk pricing</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Product specs, dimensions, delivery info *"
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3b0a66] py-2.5 text-sm font-bold text-white hover:bg-[#240540]"
                >
                  <Plus className="h-4 w-4 text-[#f5a623]" />
                  <span>Add Product</span>
                </button>
              </form>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e6e0ee] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          prod.listingStatus === "active"
                            ? "bg-[#15803d]/10 text-[#15803d]"
                            : "bg-[#f5a623]/25 text-[#8a5700]"
                        }`}
                      >
                        {prod.listingStatus === "active" ? "Active" : "Pending Fee"}
                      </span>
                      <span className="text-xs font-semibold text-[#5b516a]">
                        {prod.views || 0} views
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-extrabold text-[#1a0b2e]">{prod.title}</h3>
                    <p className="font-mono text-xs font-bold text-[#3b0a66]">
                      ${prod.priceUsd} USD · {prod.unitLabel}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStock(prod)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                        prod.inStock
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      {prod.inStock ? "In Stock" : "Out of Stock"}
                    </button>
                    {prod.listingStatus === "pending_payment" && (
                      <button
                        type="button"
                        onClick={() => {
                          setPendingProduct({ id: prod.id, title: prod.title });
                          setPayDefaultPlan("pay_per_item");
                          setPayOpen(true);
                        }}
                        className="rounded-lg bg-[#f5a623] px-3 py-1.5 text-xs font-extrabold text-[#1a0b2e]"
                      >
                        Pay $3 &amp; Publish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="rounded-lg border border-[#e6e0ee] p-2 text-red-600 hover:bg-red-50"
                      aria-label="Delete product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 3: Services */}
        {tab === "services" && (
          <section className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#e6e0ee] bg-white p-6 lg:col-span-5">
              <h2 className="text-base font-extrabold text-[#1a0b2e]">Add a Client Service</h2>
              <form onSubmit={handleCreateService} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Service title *"
                  value={srvTitle}
                  onChange={(e) => setSrvTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <select
                  value={srvCategory}
                  onChange={(e) => setSrvCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] bg-white px-3 py-2 text-sm"
                >
                  {SERVICE_CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="0"
                    placeholder="Starting USD (optional)"
                    value={srvPrice}
                    onChange={(e) => setSrvPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Turnaround"
                    value={srvTurnaround}
                    onChange={(e) => setSrvTurnaround(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what clients receive *"
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3b0a66] py-2.5 text-sm font-bold text-white"
                >
                  <Plus className="h-4 w-4 text-[#f5a623]" />
                  <span>Publish Service</span>
                </button>
              </form>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#e6e0ee] bg-white p-4"
                >
                  <div>
                    <span className="text-[11px] font-bold text-[#3b0a66]">{srv.category}</span>
                    <h3 className="mt-0.5 text-sm font-extrabold text-[#1a0b2e]">{srv.title}</h3>
                    <p className="mt-1 text-xs text-[#5b516a]">{srv.description}</p>
                    <p className="mt-2 font-mono text-xs font-bold text-[#1a0b2e]">
                      {srv.startingPriceUsd ? `From $${srv.startingPriceUsd} USD` : "Custom Quote"} ·{" "}
                      {srv.turnaround}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(srv.id)}
                    className="rounded-lg border border-[#e6e0ee] p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 4: Listing Plans & Receipts */}
        {tab === "billing" && (
          <section className="mt-6 space-y-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {LISTING_PLANS.filter((p) => p.priceUsd > 0).map((p) => (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    business.planId === p.id
                      ? "border-[#3b0a66] bg-[#3b0a66]/5"
                      : "border-[#e6e0ee] bg-white"
                  }`}
                >
                  <div>
                    <span className="rounded-full bg-[#f5a623]/20 px-2.5 py-0.5 text-[10px] font-extrabold text-[#8a5700]">
                      {p.badge}
                    </span>
                    <h3 className="mt-2 text-sm font-extrabold text-[#1a0b2e]">{p.name}</h3>
                    <p className="mt-1 font-mono text-xl font-extrabold text-[#3b0a66]">
                      ${p.priceUsd}
                      <span className="text-xs font-normal text-[#5b516a]">
                        {p.billingCycle === "monthly" ? "/mo" : " once"}
                      </span>
                    </p>
                    <ul className="mt-3 space-y-1 text-[11px] text-[#2c1f3d]">
                      {p.features.map((f) => (
                        <li key={f}>✓ {f}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingProduct({});
                      setPayDefaultPlan(p.id);
                      setPayOpen(true);
                    }}
                    className="mt-4 w-full rounded-xl bg-[#3b0a66] py-2 text-xs font-bold text-white"
                  >
                    {business.planId === p.id ? "Renew" : "Select"}
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#e6e0ee] bg-white p-6">
              <h3 className="text-base font-extrabold text-[#1a0b2e]">Payment Receipts</h3>
              {receipts.length === 0 ? (
                <p className="mt-2 text-xs text-[#5b516a]">No listing fee payments recorded yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e6e0ee] text-[#5b516a]">
                        <th className="py-2 pr-4">Reference</th>
                        <th className="py-2 pr-4">Plan</th>
                        <th className="py-2 pr-4">Method</th>
                        <th className="py-2 pr-4">Amount</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {receipts.map((r) => (
                        <tr key={r.id} className="border-b border-[#e6e0ee]/60">
                          <td className="py-2.5 pr-4 font-mono font-bold text-[#3b0a66]">
                            {r.reference}
                          </td>
                          <td className="py-2.5 pr-4 font-semibold">{getPlanById(r.planId).name}</td>
                          <td className="py-2.5 pr-4">
                            {r.method} ({r.payerAccount})
                          </td>
                          <td className="py-2.5 pr-4 font-mono font-bold">
                            ${r.amountUsd.toFixed(2)}
                          </td>
                          <td className="py-2.5 text-[#5b516a]">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tab 5: Profile & News */}
        {tab === "profile" && (
          <section className="mt-6 grid gap-8 lg:grid-cols-2">
            <form
              onSubmit={handleSaveProfile}
              className="space-y-3 rounded-2xl border border-[#e6e0ee] bg-white p-6"
            >
              <h2 className="text-base font-extrabold text-[#1a0b2e]">
                Business Profile &amp; Verification
              </h2>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Tagline"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="About your business"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={suburb}
                  onChange={(e) => setSuburb(e.target.value)}
                  placeholder="Suburb"
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Display Phone"
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="WhatsApp digits (263...)"
                  className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="Opening hours"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="Website URL"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={verificationDocRef}
                onChange={(e) => setVerificationDocRef(e.target.value)}
                placeholder="ZIMRA / Company Reg Ref (for verification)"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#3b0a66] py-2.5 text-sm font-bold text-white"
              >
                Save Storefront Details
              </button>
            </form>

            <form
              onSubmit={handlePublishNews}
              className="space-y-3 rounded-2xl border border-[#e6e0ee] bg-white p-6"
            >
              <div className="flex items-center gap-2">
                <Newspaper className="h-4 w-4 text-[#f5a623]" />
                <h2 className="text-base font-extrabold text-[#1a0b2e]">
                  Publish to ZimBusiness News
                </h2>
              </div>
              <p className="text-xs text-[#5b516a]">
                Share new launches, promos, or industry insights with 263 Mall readers.
              </p>
              <input
                type="text"
                required
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                placeholder="Headline *"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={newsSummary}
                onChange={(e) => setNewsSummary(e.target.value)}
                placeholder="Short summary *"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <textarea
                rows={5}
                required
                value={newsBody}
                onChange={(e) => setNewsBody(e.target.value)}
                placeholder="Full announcement or article text *"
                className="w-full rounded-xl border border-[#e6e0ee] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#f5a623] py-2.5 text-sm font-extrabold text-[#1a0b2e]"
              >
                Publish News Update
              </button>
            </form>
          </section>
        )}
      </main>

      {payOpen && (
        <PayListingModal
          key={`${payDefaultPlan}-${pendingProduct.id || "plan"}`}
          open={payOpen}
          onClose={() => setPayOpen(false)}
          defaultPlanId={payDefaultPlan}
          pendingProductId={pendingProduct.id}
          pendingProductTitle={pendingProduct.title}
          onSuccess={({ business: updatedBiz, products: updatedProds, receipt }) => {
            setData((prev) =>
              prev
                ? {
                    ...prev,
                    business: updatedBiz,
                    products: updatedProds,
                    receipts: [receipt, ...prev.receipts],
                  }
                : prev
            );
            setNotice(`Payment ${receipt.reference} confirmed ($${receipt.amountUsd})!`);
            refreshSession();
          }}
        />
      )}
      <Footer />
    </div>
  );
}
