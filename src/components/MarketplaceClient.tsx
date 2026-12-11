"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  Building2,
  Car,
  ChevronRight,
  Droplets,
  Flame,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Newspaper,
  Pill,
  Printer,
  Search,
  Shirt,
  ShoppingBag,
  Smartphone,
  Star,
  Store,
  Tv,
  Utensils,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";
import {
  calculateDistanceKm,
  formatMoney,
  PRODUCT_CATEGORIES,
  SELLER_TYPES,
  SERVICE_CATEGORIES,
  ZIM_PROVINCES,
} from "@/lib/plans";
import { Business, NewsArticle, Product, Service } from "@/lib/types";
import { useApp } from "./AppProvider";

interface MarketplaceClientProps {
  businesses: Omit<Business, "passwordHash">[];
  products: Product[];
  services: Service[];
  news: NewsArticle[];
  initialCity?: string;
  directoryOnly?: boolean;
}

const ESSENTIALS_TILES = [
  { id: "zesa", label: "Electricity", sub: "ZESA", icon: Zap, href: "/essentials?tab=zesa", tone: "bg-amber-50 text-amber-700" },
  { id: "airtime", label: "Airtime", sub: "Econet/NetOne", icon: Smartphone, href: "/essentials?tab=airtime", tone: "bg-blue-50 text-blue-700" },
  { id: "data", label: "Data Bundles", sub: "Wi-Fi & LTE", icon: Wifi, href: "/essentials?tab=data", tone: "bg-indigo-50 text-indigo-700" },
  { id: "tv", label: "DStv / GOtv", sub: "TV Bills", icon: Tv, href: "/essentials?tab=tv", tone: "bg-purple-50 text-purple-700" },
  { id: "water", label: "Water Bills", sub: "Council", icon: Droplets, href: "/essentials?tab=water", tone: "bg-cyan-50 text-cyan-700" },
  { id: "groceries", label: "Groceries", sub: "Local Shops", icon: Utensils, href: "/#products", tone: "bg-emerald-50 text-emerald-700" },
  { id: "pharmacy", label: "Pharmacy", sub: "Care", icon: Pill, href: "/businesses", tone: "bg-rose-50 text-rose-700" },
  { id: "transport", label: "Delivery", sub: "Courier", icon: Car, href: "/#services", tone: "bg-slate-100 text-slate-700" },
];

const CATEGORY_QUICK_ICONS = [
  { label: "Printing", cat: "Printing & Stationery", icon: Printer },
  { label: "Electronics", cat: "Electronics & Solar", icon: Zap },
  { label: "Signage", cat: "Signage & Apparel", icon: Store },
  { label: "Fashion", cat: "Fashion & Lifestyle", icon: Shirt },
  { label: "Food", cat: "Food & Groceries", icon: Utensils },
  { label: "Home", cat: "Home & Office", icon: Home },
  { label: "Gas & Solar", cat: "Electronics & Solar", icon: Flame },
  { label: "All Items", cat: "All", icon: ShoppingBag },
];

export function MarketplaceClient({
  businesses,
  products,
  services,
  news,
  initialCity,
  directoryOnly = false,
}: MarketplaceClientProps) {
  const {
    currency,
    addToCart,
    openServiceInquiry,
    location,
    setLocationModalOpen,
    savedProductIds,
    savedBusinessIds,
    toggleSaved,
  } = useApp();

  const [search, setSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [compareCheapest, setCompareCheapest] = useState(false);
  const [expandAllZim, setExpandAllZim] = useState(true);

  const [sortBy, setSortBy] = useState<"recommended" | "top_rated" | "newest">("recommended");
  const [province, setProvince] = useState<string>("All provinces");
  const [sellerType, setSellerType] = useState<string>("All seller types");
  const [selectedCity, setSelectedCity] = useState<string>(initialCity || "All cities");
  const [ratedFourPlus, setRatedFourPlus] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [productCat, setProductCat] = useState<string>("All");
  const [serviceCat, setServiceCat] = useState<string>("All");

  const bizById = useMemo(() => {
    const map = new Map<string, Omit<Business, "passwordHash">>();
    for (const b of businesses) map.set(b.id, b);
    return map;
  }, [businesses]);

  const getDistanceForBusiness = (biz: Omit<Business, "passwordHash">): number | null => {
    if (location.lat !== undefined && location.lng !== undefined) {
      return calculateDistanceKm(location.lat, location.lng, biz.lat, biz.lng);
    }
    return null;
  };

  // Rank proximity score cleanly based on user's selected city/suburb or GPS
  const getLocationScore = (biz: Omit<Business, "passwordHash">): number => {
    const dist = getDistanceForBusiness(biz);
    if (dist !== null) return dist;
    if (
      location.suburb &&
      location.suburb !== "All suburbs" &&
      biz.suburb.toLowerCase() === location.suburb.toLowerCase()
    ) {
      return 0;
    }
    if (location.city !== "All cities" && biz.city.toLowerCase() === location.city.toLowerCase()) {
      return 1;
    }
    return 2;
  };

  const shopMeta = useMemo(() => {
    const map = new Map<
      string,
      { chips: string[]; productCount: number; serviceCount: number; searchBlob: string }
    >();
    for (const biz of businesses) {
      const bizProducts = products.filter((p) => p.businessId === biz.id);
      const bizServices = services.filter((s) => s.businessId === biz.id);
      const chips = [
        ...bizProducts.map((p) => p.title.split("(")[0].trim()),
        ...bizServices.map((s) => s.title.split("&")[0].trim()),
      ].slice(0, 3);
      const searchBlob = [
        biz.name,
        biz.tagline,
        biz.category,
        biz.city,
        biz.suburb,
        biz.province,
        ...bizProducts.map((p) => `${p.title} ${p.category}`),
        ...bizServices.map((s) => `${s.title} ${s.category}`),
      ]
        .join(" ")
        .toLowerCase();

      map.set(biz.id, {
        chips,
        productCount: bizProducts.length,
        serviceCount: bizServices.length,
        searchBlob,
      });
    }
    return map;
  }, [businesses, products, services]);

  const q = search.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (q.length < 2) return [];
    const prodHits = products
      .filter((p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      .slice(0, 4)
      .map((p) => ({ label: p.title, kind: "Product", query: p.title }));
    const bizHits = businesses
      .filter((b) => b.name.toLowerCase().includes(q) || b.suburb.toLowerCase().includes(q))
      .slice(0, 3)
      .map((b) => ({ label: `${b.name} (${b.suburb})`, kind: "Business", query: b.name }));
    return [...prodHits, ...bizHits];
  }, [q, products, businesses]);

  const filteredShops = useMemo(() => {
    const list = businesses.filter((b) => {
      const activeCity = directoryOnly ? selectedCity : expandAllZim ? "All cities" : location.city;
      if (activeCity !== "All cities" && b.city.toLowerCase() !== activeCity.toLowerCase()) {
        return false;
      }
      if (province !== "All provinces" && b.province !== province) return false;
      if (sellerType !== "All seller types" && b.sellerType !== sellerType) return false;
      if (ratedFourPlus && b.rating < 4) return false;
      if (verifiedOnly && !b.verified) return false;
      if (q) {
        const meta = shopMeta.get(b.id);
        if (!meta?.searchBlob.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "top_rated") {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    if (sortBy === "newest") {
      return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return [...list].sort(
      (a, b) =>
        getLocationScore(a) - getLocationScore(b) ||
        Number(b.featured) - Number(a.featured) ||
        b.rating - a.rating
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    businesses,
    directoryOnly,
    selectedCity,
    expandAllZim,
    location,
    province,
    sellerType,
    ratedFourPlus,
    verifiedOnly,
    q,
    shopMeta,
    sortBy,
  ]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const biz = bizById.get(p.businessId);
      if (
        !expandAllZim &&
        location.city !== "All cities" &&
        biz &&
        biz.city.toLowerCase() !== location.city.toLowerCase()
      ) {
        return false;
      }
      if (productCat !== "All" && p.category !== productCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false) ||
        (biz?.suburb.toLowerCase().includes(q) ?? false)
      );
    });

    if (compareCheapest) {
      return [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    }

    return [...list].sort((a, b) => {
      const bizA = bizById.get(a.businessId);
      const bizB = bizById.get(b.businessId);
      const scoreA = bizA ? getLocationScore(bizA) : 999;
      const scoreB = bizB ? getLocationScore(bizB) : 999;
      return (
        Number(b.sponsored || false) - Number(a.sponsored || false) ||
        scoreA - scoreB ||
        Number(b.featured) - Number(a.featured)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, productCat, q, bizById, expandAllZim, location, compareCheapest]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const biz = bizById.get(s.businessId);
      if (serviceCat !== "All" && s.category !== serviceCat) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [services, serviceCat, q, bizById]);

  const locationDisplay =
    location.city === "All cities"
      ? "All Zimbabwe"
      : location.suburb && location.suburb !== "All suburbs"
      ? `${location.suburb}, ${location.city}`
      : `${location.city}, Zimbabwe`;

  const trackProductView = (productId: string) => {
    fetch(`/api/products/${productId}/view`, { method: "POST" }).catch(() => undefined);
  };

  return (
    <main className="flex-1 bg-[#f7f7f8]">
      {/* Mobile-First SuperApp Hero & Top Search */}
      <section className="bg-[#240540] pb-7 pt-6 text-white">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <MapPin className="h-3.5 w-3.5 text-[#f5a623]" />
              <span>{locationDisplay}</span>
              <span className="text-[#f5a623]">· Change</span>
            </button>

            <div className="flex items-center gap-2 text-xs">
              <Link
                href="/pay-ecocash"
                className="rounded-full bg-[#f5a623] px-3 py-1 font-extrabold text-[#1a0b2e]"
              >
                EcoCash: 0788723331
              </Link>
              <Link
                href="/business/signin"
                className="hidden rounded-full border border-white/25 px-3 py-1 font-bold text-white sm:inline-block"
              >
                Seller Portal
              </Link>
            </div>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {directoryOnly
              ? `Shops & Suppliers in ${selectedCity === "All cities" ? "Zimbabwe" : selectedCity}`
              : "What are you looking for?"}
          </h1>

          {/* Top Search Bar with Live Suggestions */}
          <div className="relative mt-3">
            <div className="flex gap-2">
              <input
                type="search"
                value={search}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search products, shops, services, or suburbs..."
                className="min-h-[48px] flex-1 rounded-xl border-0 bg-white px-4 text-sm font-medium text-[#1a0b2e] outline-none placeholder:text-[#64748b] sm:text-base"
              />
              <button
                type="button"
                aria-label="Search 263 Mall"
                className="inline-flex min-h-[48px] min-w-[52px] items-center justify-center rounded-xl bg-[#f5a623] text-[#1a0b2e] transition hover:bg-[#df9011]"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-[54px] z-30 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white text-[#1a0b2e] shadow-xl">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onMouseDown={() => {
                      setSearch(s.query);
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center justify-between border-b border-[#f1f5f9] px-4 py-2.5 text-left text-xs hover:bg-[#f8fafc]"
                  >
                    <span className="font-bold">{s.label}</span>
                    <span className="rounded bg-[#f3eeff] px-2 py-0.5 text-[10px] font-bold text-[#3b0a66]">
                      {s.kind}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SuperApp Dual Quick Shortcuts */}
          {!directoryOnly && (
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <a
                href="#products"
                className="flex items-center justify-between rounded-xl bg-white/10 p-3 text-left transition hover:bg-white/15"
              >
                <div>
                  <p className="text-xs font-extrabold text-white">Shop products</p>
                  <p className="text-[11px] text-white/75">Zero buyer fees</p>
                </div>
                <ShoppingBag className="h-5 w-5 text-[#f5a623]" />
              </a>
              <Link
                href="/businesses"
                className="flex items-center justify-between rounded-xl bg-white/10 p-3 text-left transition hover:bg-white/15"
              >
                <div>
                  <p className="text-xs font-extrabold text-white">Find businesses</p>
                  <p className="text-[11px] text-white/75">Local suppliers</p>
                </div>
                <Store className="h-5 w-5 text-[#f5a623]" />
              </Link>
              <Link
                href="/essentials"
                className="flex items-center justify-between rounded-xl bg-white/10 p-3 text-left transition hover:bg-white/15"
              >
                <div>
                  <p className="text-xs font-extrabold text-white">Pay &amp; Recharge</p>
                  <p className="text-[11px] text-white/75">ZESA, Airtime, Bills</p>
                </div>
                <Zap className="h-5 w-5 text-[#f5a623]" />
              </Link>
              <Link
                href="/business/signin?mode=register"
                className="flex items-center justify-between rounded-xl bg-white/10 p-3 text-left transition hover:bg-white/15"
              >
                <div>
                  <p className="text-xs font-extrabold text-white">Sell on 263 Mall</p>
                  <p className="text-[11px] text-white/75">List your shop</p>
                </div>
                <Building2 className="h-5 w-5 text-[#f5a623]" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Everyday Essentials & Payments Grid (Econet SuperApp style) */}
      {!directoryOnly && (
        <section className="mx-auto max-w-[1280px] px-3 pt-6 sm:px-4">
          <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#1a0b2e]">
                  Everyday Essentials &amp; Payments
                </h2>
                <p className="text-xs text-[#64748b]">
                  Manage ZESA meters, airtime, bills &amp; household shopping
                </p>
              </div>
              <Link
                href="/essentials"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3b0a66] hover:underline"
              >
                <span>Open Hub</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
              {ESSENTIALS_TILES.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex flex-col items-center rounded-xl border border-transparent p-2 text-center transition hover:border-[#e5e7eb] hover:bg-[#f8fafc]"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="mt-1.5 text-[11px] font-bold leading-tight text-[#1a0b2e]">
                      {item.label}
                    </span>
                    <span className="text-[10px] text-[#64748b]">{item.sub}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Explore Categories Icon Grid */}
      {!directoryOnly && (
        <section className="mx-auto max-w-[1280px] px-3 pt-5 sm:px-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#1a0b2e]">Explore categories</h2>
            <a href="#products" className="text-xs font-bold text-[#3b0a66] hover:underline">
              See all →
            </a>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {CATEGORY_QUICK_ICONS.map((c) => {
              const Icon = c.icon;
              const active = productCat === c.cat;
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => {
                    setProductCat(c.cat);
                    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition ${
                    active
                      ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                      : "border-[#e5e7eb] bg-white text-[#1a0b2e] hover:border-[#3b0a66]/40"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="mt-1.5 text-[11px] font-bold">{c.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Recommended Near You + Compare Prices */}
      {!directoryOnly && (
        <section id="products" className="mx-auto max-w-[1280px] px-3 pt-7 sm:px-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-extrabold text-[#1a0b2e]">
                Recommended near {locationDisplay}
              </h2>
              <p className="text-xs text-[#64748b]">
                Nearest suppliers shown first · Zero buyer checkout fees
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareCheapest((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  compareCheapest
                    ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                    : "border-[#e5e7eb] bg-white text-[#1a0b2e]"
                }`}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>Compare Cheapest Prices</span>
              </button>

              <button
                type="button"
                onClick={() => setExpandAllZim((v) => !v)}
                className="rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-bold text-[#3b0a66]"
              >
                {expandAllZim ? "Showing All Zimbabwe" : `Only ${location.city} (Expand)`}
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setProductCat(cat)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  productCat === cat
                    ? "bg-[#3b0a66] text-white"
                    : "border border-[#e5e7eb] bg-white text-[#475569]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center">
              <p className="text-sm font-bold text-[#1a0b2e]">No matching products in this view</p>
              <button
                type="button"
                onClick={() => {
                  setExpandAllZim(true);
                  setProductCat("All");
                  setSearch("");
                }}
                className="mt-3 rounded-lg bg-[#3b0a66] px-4 py-2 text-xs font-bold text-white"
              >
                Show all Zimbabwe products
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const biz = bizById.get(product.businessId);
                if (!biz) return null;
                const distKm = getDistanceForBusiness(biz);
                const isSaved = savedProductIds.includes(product.id);

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white transition hover:border-[#3b0a66]/40"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#f3eeff]">
                      <img
                        src={product.image}
                        alt={product.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                      <button
                        type="button"
                        onClick={() => toggleSaved("product", product.id)}
                        aria-label={isSaved ? "Remove from saved" : "Save product"}
                        className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#1a0b2e] shadow-xs"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isSaved ? "fill-red-500 text-red-500" : "text-[#475569]"
                          }`}
                        />
                      </button>
                      {product.sponsored && (
                        <span className="absolute left-2.5 top-2.5 rounded-md bg-[#1a0b2e]/90 px-2 py-0.5 text-[10px] font-bold text-[#f5a623]">
                          Sponsored
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-3.5">
                      <Link
                        href={`/businesses/${biz.slug}`}
                        onClick={() => trackProductView(product.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3b0a66] hover:underline"
                      >
                        <span className="truncate">{biz.name}</span>
                        {biz.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />}
                      </Link>

                      <h3 className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-[#1a0b2e] sm:text-sm">
                        {product.title}
                      </h3>

                      <p className="mt-1 text-[11px] text-[#64748b]">
                        {biz.suburb}, {biz.city}
                        {distKm !== null ? ` · ${distKm} km` : ""}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1 text-[10px] font-semibold">
                        <span
                          className={`rounded px-1.5 py-0.5 ${
                            product.inStock
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {product.inStock ? "In Stock" : "Out of Stock"}
                        </span>
                        {(product.deliveryAvailable ?? biz.deliveryAvailable ?? true) && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                            Delivery
                          </span>
                        )}
                        {(product.collectionAvailable ?? biz.pickupAvailable ?? true) && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                            Pickup
                          </span>
                        )}
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                        <div>
                          <p className="font-mono text-sm font-black text-[#1a0b2e] sm:text-base">
                            {product.quoteOnly
                              ? `From ${formatMoney(product.priceUsd, currency)}`
                              : formatMoney(product.priceUsd, currency)}
                          </p>
                          {product.deliveryFeeUsd ? (
                            <p className="text-[10px] text-[#64748b]">
                              +{formatMoney(product.deliveryFeeUsd, currency)} delivery
                            </p>
                          ) : (
                            <p className="text-[10px] text-[#64748b]">{product.turnaround}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={!product.inStock}
                          onClick={() => {
                            trackProductView(product.id);
                            addToCart(product, biz);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#3b0a66] px-2.5 py-2 text-[11px] font-bold text-white transition hover:bg-[#240540] disabled:opacity-40"
                        >
                          <ShoppingBag className="h-3.5 w-3.5 text-[#f5a623]" />
                          <span>{product.quoteOnly ? "Quote" : "Order"}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Popular Businesses / Shop263 Directory Grid */}
      <section id="shops" className="mx-auto max-w-[1280px] px-3 py-8 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#1a0b2e] sm:text-xl">
              {directoryOnly ? `${filteredShops.length} Local Businesses` : "Popular businesses nearby"}
            </h2>
            <p className="text-xs text-[#64748b]">
              Verified shops and suppliers around {locationDisplay}
            </p>
          </div>
          {!directoryOnly && (
            <Link
              href="/businesses"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3b0a66] hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Directory Filters when on /businesses */}
        {directoryOnly && (
          <div className="mt-4 space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-3">
              <select
                aria-label="Sort shops"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "recommended" | "top_rated" | "newest")}
                className="min-h-[42px] rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm font-medium"
              >
                <option value="recommended">Sort: Nearest &amp; Recommended</option>
                <option value="top_rated">Sort: Top rated</option>
                <option value="newest">Sort: Newest</option>
              </select>
              <select
                aria-label="Filter by province"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm font-medium"
              >
                {ZIM_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by seller type"
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#cbd5e1] bg-white px-3 text-sm font-medium"
              >
                {SELLER_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#1a0b2e]">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={ratedFourPlus}
                  onChange={(e) => setRatedFourPlus(e.target.checked)}
                />
                <span>Rated 4★+</span>
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                />
                <span>Verified</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {["All cities", "Harare", "Bulawayo", "Mutare", "Gweru"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedCity(c)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      selectedCity === c
                        ? "bg-[#3b0a66] text-white"
                        : "border border-[#e2e8f0] bg-white text-[#1a0b2e]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredShops.map((biz) => {
            const meta = shopMeta.get(biz.id);
            const distKm = getDistanceForBusiness(biz);
            const isBizSaved = savedBusinessIds.includes(biz.id);

            return (
              <div
                key={biz.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-20 w-full" style={{ background: biz.bannerGradient }}>
                  {biz.verified && (
                    <span className="absolute left-3 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                      <BadgeCheck className="h-3 w-3" />
                      <span>Verified</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSaved("business", biz.id)}
                    aria-label={isBizSaved ? "Remove shop from saved" : "Save shop"}
                    className="absolute right-3 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#1a0b2e]"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isBizSaved ? "fill-red-500 text-red-500" : "text-[#475569]"
                      }`}
                    />
                  </button>
                  <div
                    className="absolute -bottom-5 left-4 flex h-11 w-11 items-center justify-center rounded-[10px] border-[2.5px] border-white text-sm font-extrabold text-white shadow-xs"
                    style={{ backgroundColor: biz.accentColor }}
                  >
                    {biz.logoInitials}
                  </div>
                </div>

                <Link href={`/businesses/${biz.slug}`} className="flex flex-1 flex-col px-4 pb-4 pt-7">
                  <h3 className="text-[15px] font-bold text-[#1a0b2e] group-hover:text-[#3b0a66]">
                    {biz.name}
                  </h3>

                  <div className="mt-1 flex items-center gap-1.5 text-[12px]">
                    {biz.reviewCount > 0 ? (
                      <>
                        <Star className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                        <span className="font-bold text-[#1a0b2e]">{biz.rating.toFixed(1)}</span>
                        <span className="text-[#64748b]">({biz.reviewCount} reviews)</span>
                      </>
                    ) : (
                      <span className="text-[#64748b]">No customer reviews yet</span>
                    )}
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-[#64748b]">
                    {biz.tagline}
                  </p>

                  {meta && meta.chips.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {meta.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full bg-[#f3eeff] px-2.5 py-0.5 text-[11px] font-semibold text-[#3b0a66]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-3">
                    <p className="flex items-center gap-1 text-[11.5px] text-[#64748b]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3b0a66]" />
                      <span>
                        {biz.suburb}, {biz.city}
                        {distKm !== null ? ` · ${distKm} km` : ""} · {meta?.productCount ?? 0}{" "}
                        products
                      </span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#3b0a66]">
                        {biz.sellerType}
                      </span>
                      {biz.deliveryAvailable && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                          Delivery
                        </span>
                      )}
                      {biz.pickupAvailable && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700">
                          Pickup
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services Marketplace */}
      {!directoryOnly && (
        <section id="services" className="border-t border-[#e5e7eb] bg-white">
          <div className="mx-auto max-w-[1280px] px-3 py-8 sm:px-4">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <h2 className="text-lg font-extrabold text-[#1a0b2e] sm:text-xl">
                  Local Services Marketplace
                </h2>
                <p className="text-xs text-[#64748b]">
                  Printing, branding, web development, solar installation &amp; corporate supplies
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SERVICE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceCat(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      serviceCat === cat
                        ? "bg-[#3b0a66] text-white"
                        : "border border-[#e5e7eb] bg-[#f7f7f8] text-[#475569]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((srv) => {
                const biz = bizById.get(srv.businessId);
                if (!biz) return null;
                return (
                  <div
                    key={srv.id}
                    className="flex flex-col rounded-2xl border border-[#e5e7eb] bg-[#f7f7f8] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#e5e7eb] bg-white px-2 py-0.5 text-[11px] font-bold text-[#3b0a66]">
                        <Wrench className="h-3 w-3" />
                        <span>{srv.category}</span>
                      </span>
                      <Link
                        href={`/businesses/${biz.slug}`}
                        className="font-bold text-[#1a0b2e] hover:text-[#3b0a66]"
                      >
                        {biz.name}
                      </Link>
                    </div>
                    <h3 className="mt-2.5 text-sm font-extrabold text-[#1a0b2e]">{srv.title}</h3>
                    <p className="mt-1 flex-1 text-xs text-[#64748b]">{srv.description}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#e5e7eb] pt-3">
                      <span className="font-mono text-xs font-bold text-[#1a0b2e]">
                        {srv.startingPriceUsd
                          ? `From ${formatMoney(srv.startingPriceUsd, currency)}`
                          : "Custom Quote"}
                      </span>
                      <button
                        type="button"
                        onClick={() => openServiceInquiry(srv, biz)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#15803d] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Get Quote</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Clean Pointer to Separate ZimBusiness News Tab */}
            {news.length > 0 && (
              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#e5e7eb] bg-[#f8fafc] p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3b0a66] text-[#f5a623]">
                    <Newspaper className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
                      263 Discover · ZimBusiness News
                    </p>
                    <p className="text-sm font-extrabold text-[#1a0b2e]">{news[0].title}</p>
                  </div>
                </div>
                <Link
                  href="/news"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#3b0a66] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <span>Read ZimBusiness News</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
