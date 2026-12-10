"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  MapPin,
  MessageCircle,
  Newspaper,
  Search,
  ShoppingBag,
  Smartphone,
  Star,
  Wrench,
} from "lucide-react";
import {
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

export function MarketplaceClient({
  businesses,
  products,
  services,
  news,
  initialCity = "All cities",
  directoryOnly = false,
}: MarketplaceClientProps) {
  const { currency, addToCart, openServiceInquiry } = useApp();

  // Shop263-style directory controls
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"recommended" | "top_rated" | "newest">("recommended");
  const [province, setProvince] = useState<string>("All provinces");
  const [sellerType, setSellerType] = useState<string>("All seller types");
  const [selectedCity, setSelectedCity] = useState<string>(initialCity);
  const [ratedFourPlus, setRatedFourPlus] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Products & Services filters
  const [productCat, setProductCat] = useState<string>("All");
  const [serviceCat, setServiceCat] = useState<string>("All");

  const bizById = useMemo(() => {
    const map = new Map<string, Omit<Business, "passwordHash">>();
    for (const b of businesses) map.set(b.id, b);
    return map;
  }, [businesses]);

  // Precompute sample item pills & counts per shop (matches Shop263 card layout)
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

  // City pill counts
  const cityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of businesses) {
      counts.set(b.city, (counts.get(b.city) || 0) + 1);
    }
    const ordered = ["Harare", "Bulawayo", "Mutare", "Chitungwiza", "Gweru", "Masvingo"];
    const extras = Array.from(counts.keys()).filter((c) => !ordered.includes(c));
    return [...ordered, ...extras].map((city) => ({
      city,
      count: counts.get(city) || 0,
    }));
  }, [businesses]);

  const q = search.trim().toLowerCase();

  const filteredShops = useMemo(() => {
    const list = businesses.filter((b) => {
      if (selectedCity !== "All cities" && b.city.toLowerCase() !== selectedCity.toLowerCase()) {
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
      (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating
    );
  }, [businesses, selectedCity, province, sellerType, ratedFourPlus, verifiedOnly, q, shopMeta, sortBy]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const biz = bizById.get(p.businessId);
      if (
        selectedCity !== "All cities" &&
        biz &&
        biz.city.toLowerCase() !== selectedCity.toLowerCase()
      ) {
        return false;
      }
      if (productCat !== "All" && p.category !== productCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [products, productCat, q, bizById, selectedCity]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const biz = bizById.get(s.businessId);
      if (
        selectedCity !== "All cities" &&
        biz &&
        biz.city.toLowerCase() !== selectedCity.toLowerCase()
      ) {
        return false;
      }
      if (serviceCat !== "All" && s.category !== serviceCat) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [services, serviceCat, q, bizById, selectedCity]);

  const leadNews = news[0];
  const sideNews = news.slice(1, 4);

  const heroHeading =
    selectedCity === "All cities"
      ? "263 Mall — Shops, Products & Services in Zimbabwe"
      : `Shops & Listings in ${selectedCity}`;

  return (
    <main className="flex-1 bg-[#f7f7f8]">
      {/* Solid Brand Hero Band (Shop263 directory style) */}
      <section className="bg-[#240540] py-8 text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-3 sm:px-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">{heroHeading}</h1>
            <p className="mt-1.5 text-sm text-white/80">
              Search by shop name or by what they sell — business cards, solar kits, printing,
              leather goods, websites…
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/businesses/print-circuit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <BadgeCheck className="h-3.5 w-3.5 text-[#f5a623]" />
              <span>Featured: Print Circuit</span>
            </Link>
            <Link
              href="/pay-ecocash"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#f5a623]" />
              <span>EcoCash Shortcut: 0788723331</span>
            </Link>
            <Link
              href="/business/signin?mode=register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5a623] px-4 py-2 text-xs font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>List Your Business</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Search & Filter Controls + Shops Grid (Shop263 /shops/?city=Harare Layout) */}
      <section id="shops" className="mx-auto max-w-[1280px] px-3 py-6 sm:px-4">
        {/* Search Row */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex gap-2"
        >
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shops or what they sell, e.g. business cards, solar, banners, Harare"
            className="min-h-[48px] flex-1 rounded-[10px] border-[1.5px] border-[#cbd5e1] bg-white px-4 text-base text-[#1a0b2e] outline-none transition focus:border-[#3b0a66]"
          />
          <button
            type="submit"
            aria-label="Search 263 Mall"
            className="inline-flex min-h-[48px] min-w-[52px] items-center justify-center rounded-[10px] bg-[#3b0a66] text-white transition hover:bg-[#240540]"
          >
            <Search className="h-5 w-5" />
          </button>
        </form>

        {/* Stacked / Clean Filter Controls */}
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <select
            aria-label="Sort shops"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "recommended" | "top_rated" | "newest")}
            className="min-h-[44px] w-full rounded-[10px] border-[1.5px] border-[#cbd5e1] bg-white px-3 text-[15px] font-medium text-[#1a0b2e] outline-none focus:border-[#3b0a66]"
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="top_rated">Sort: Top rated</option>
            <option value="newest">Sort: Newest</option>
          </select>

          <select
            aria-label="Filter by province"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="min-h-[44px] w-full rounded-[10px] border-[1.5px] border-[#cbd5e1] bg-white px-3 text-[15px] font-medium text-[#1a0b2e] outline-none focus:border-[#3b0a66]"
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
            className="min-h-[44px] w-full rounded-[10px] border-[1.5px] border-[#cbd5e1] bg-white px-3 text-[15px] font-medium text-[#1a0b2e] outline-none focus:border-[#3b0a66]"
          >
            {SELLER_TYPES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Inline Checkboxes */}
        <div className="mt-3 flex flex-wrap items-center gap-5 text-sm font-medium text-[#1a0b2e]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={ratedFourPlus}
              onChange={(e) => setRatedFourPlus(e.target.checked)}
              className="h-4 w-4 accent-[#3b0a66]"
            />
            <span>Rated 4★+</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-[#3b0a66]"
            />
            <span>Verified</span>
          </label>
        </div>

        {/* City Filter Pill Strip (Shop263 .sd-cities) */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCity("All cities")}
            className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-[14px] font-semibold transition ${
              selectedCity === "All cities"
                ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                : "border-[#e2e8f0] bg-white text-[#1a0b2e] hover:border-[#3b0a66]/50"
            }`}
          >
            All cities ({businesses.length})
          </button>
          {cityCounts.map(({ city, count }) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-[14px] font-semibold transition ${
                selectedCity.toLowerCase() === city.toLowerCase()
                  ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                  : "border-[#e2e8f0] bg-white text-[#1a0b2e] hover:border-[#3b0a66]/50"
              }`}
            >
              {city} ({count})
            </button>
          ))}
        </div>

        {/* Results Count */}
        <p className="mt-5 text-[15px] font-medium text-[#64748b]">
          {filteredShops.length} {filteredShops.length === 1 ? "shop" : "shops"}
        </p>

        {/* Shop Cards Grid (Shop263 exact card anatomy) */}
        {filteredShops.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-10 text-center">
            <p className="text-sm font-bold text-[#1a0b2e]">
              No shops match your current filters
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCity("All cities");
                setProvince("All provinces");
                setSellerType("All seller types");
                setRatedFourPlus(false);
                setVerifiedOnly(false);
                setSearch("");
              }}
              className="mt-3 rounded-lg bg-[#3b0a66] px-4 py-2 text-xs font-bold text-white"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredShops.map((biz) => {
              const meta = shopMeta.get(biz.id);
              return (
                <Link
                  key={biz.id}
                  href={`/businesses/${biz.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* 80px Banner + Overlapping 44x44 Logo Badge */}
                  <div
                    className="relative h-20 w-full"
                    style={{ background: biz.bannerGradient }}
                  >
                    {biz.verified && (
                      <span className="absolute right-3 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                        <BadgeCheck className="h-3 w-3" />
                        <span>Verified</span>
                      </span>
                    )}
                    <div
                      className="absolute -bottom-5 left-4 flex h-11 w-11 items-center justify-center rounded-[10px] border-[2.5px] border-white text-sm font-extrabold text-white shadow-xs"
                      style={{ backgroundColor: biz.accentColor }}
                    >
                      {biz.logoInitials}
                    </div>
                  </div>

                  {/* Card Info */}
                  <div className="flex flex-1 flex-col px-4 pb-4 pt-7">
                    <h2 className="text-[15px] font-bold text-[#1a0b2e] group-hover:text-[#3b0a66]">
                      {biz.name}
                    </h2>

                    <div className="mt-1 flex items-center gap-1.5 text-[13px]">
                      {biz.reviewCount > 0 ? (
                        <>
                          <Star className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                          <span className="font-bold text-[#1a0b2e]">{biz.rating.toFixed(1)}</span>
                          <span className="text-[#64748b]">
                            ({biz.reviewCount} {biz.reviewCount === 1 ? "review" : "reviews"})
                          </span>
                        </>
                      ) : (
                        <span className="text-[#64748b]">New — no reviews yet</span>
                      )}
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-[#64748b]">
                      {biz.tagline}
                    </p>

                    {/* Up to 3 Sample Item Pill Chips */}
                    {meta && meta.chips.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {meta.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full bg-[#f3eeff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#3b0a66]"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-3">
                      <p className="flex items-center gap-1 text-[12px] text-[#64748b]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3b0a66]" />
                        <span>
                          {biz.city}, {biz.suburb} · {meta?.productCount ?? 0} products
                          {meta && meta.serviceCount > 0 ? ` · ${meta.serviceCount} services` : ""}
                        </span>
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#3b0a66]">
                        {biz.sellerType}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {!directoryOnly && (
        <>
          {/* Order Products Online */}
          <section id="products" className="mx-auto max-w-[1280px] px-3 py-8 sm:px-4">
            <div className="flex flex-col justify-between gap-4 border-b border-[#e5e7eb] pb-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
                  Zero Buyer Fee · Direct WhatsApp Checkout
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1a0b2e]">
                  Order Products Online
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setProductCat(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      productCat === cat
                        ? "bg-[#3b0a66] text-white"
                        : "border border-[#e5e7eb] bg-white text-[#475569] hover:text-[#1a0b2e]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center text-sm text-[#64748b]">
                No products match your current city or category filter.
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => {
                  const biz = bizById.get(product.businessId);
                  if (!biz) return null;
                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white transition hover:border-[#3b0a66]/40"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#f3eeff]">
                        <img
                          src={product.image}
                          alt={product.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                        <div className="absolute left-3 top-3 flex items-center gap-1.5">
                          <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1a0b2e]">
                            {product.category}
                          </span>
                          {product.quoteOnly && (
                            <span className="rounded-md bg-[#f5a623] px-2 py-1 text-[11px] font-extrabold text-[#1a0b2e]">
                              Bulk Quote
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <Link
                            href={`/businesses/${biz.slug}`}
                            className="inline-flex items-center gap-1 font-bold text-[#3b0a66] hover:underline"
                          >
                            <span>{biz.name}</span>
                            {biz.verified && <BadgeCheck className="h-3.5 w-3.5 text-[#15803d]" />}
                          </Link>
                          <span className="text-[11px] font-medium text-[#64748b]">{biz.city}</span>
                        </div>

                        <h3 className="mt-2 text-base font-extrabold leading-snug text-[#1a0b2e]">
                          {product.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#64748b]">
                          {product.description}
                        </p>

                        <div className="mt-4 flex items-end justify-between border-t border-[#e5e7eb] pt-4">
                          <div>
                            <p className="font-mono text-lg font-bold text-[#1a0b2e]">
                              {product.quoteOnly
                                ? `From ${formatMoney(product.priceUsd, currency)}`
                                : formatMoney(product.priceUsd, currency)}
                            </p>
                            <p className="text-[11px] text-[#64748b]">
                              {product.unitLabel} · {product.turnaround}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(product, biz)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b0a66] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#240540]"
                          >
                            <ShoppingBag className="h-3.5 w-3.5 text-[#f5a623]" />
                            <span>{product.quoteOnly ? "Add to Quote" : "Order"}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Services & Client Solutions */}
          <section id="services" className="border-y border-[#e5e7eb] bg-white">
            <div className="mx-auto max-w-[1280px] px-3 py-10 sm:px-4">
              <div className="flex flex-col justify-between gap-4 border-b border-[#e5e7eb] pb-4 md:flex-row md:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
                    Hire Trusted Professionals &amp; Studios
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1a0b2e]">
                    Services &amp; Business Solutions
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SERVICE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setServiceCat(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        serviceCat === cat
                          ? "bg-[#3b0a66] text-white"
                          : "border border-[#e5e7eb] bg-[#f7f7f8] text-[#475569] hover:text-[#1a0b2e]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredServices.map((srv) => {
                  const biz = bizById.get(srv.businessId);
                  if (!biz) return null;
                  return (
                    <div
                      key={srv.id}
                      className="flex flex-col rounded-2xl border border-[#e5e7eb] bg-[#f7f7f8] p-5 transition hover:border-[#3b0a66]/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] font-bold text-[#3b0a66]">
                          <Wrench className="h-3 w-3" />
                          <span>{srv.category}</span>
                        </span>
                        <Link
                          href={`/businesses/${biz.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1a0b2e] hover:text-[#3b0a66]"
                        >
                          <span>{biz.name}</span>
                          {biz.verified && <BadgeCheck className="h-3.5 w-3.5 text-[#15803d]" />}
                        </Link>
                      </div>

                      <h3 className="mt-3 text-base font-extrabold text-[#1a0b2e]">{srv.title}</h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#64748b]">
                        {srv.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {srv.highlights.slice(0, 3).map((h) => (
                          <span
                            key={h}
                            className="rounded-md border border-[#e5e7eb] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#475569]"
                          >
                            {h}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#e5e7eb] pt-4">
                        <div>
                          <p className="font-mono text-sm font-bold text-[#1a0b2e]">
                            {srv.startingPriceUsd
                              ? `From ${formatMoney(srv.startingPriceUsd, currency)}`
                              : "Custom Quote"}
                          </p>
                          <p className="text-[11px] text-[#64748b]">{srv.turnaround}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openServiceInquiry(srv, biz)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#166534]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Get Quote</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Business Monetization Banner */}
          <section className="mx-auto max-w-[1280px] px-3 pt-8 sm:px-4">
            <div className="grid items-center gap-6 rounded-2xl bg-[#240540] p-6 text-white sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="inline-block rounded-full bg-[#f5a623] px-3 py-1 text-[11px] font-extrabold text-[#1a0b2e]">
                  For Zimbabwean Businesses on 263 Mall
                </span>
                <h2 className="mt-3 text-xl font-extrabold sm:text-2xl">
                  List your business to get clients — and pay a small fee to publish products
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-white/80">
                  Sign in or register your business in 60 seconds. Get your shop card in the 263
                  Mall directory, receive zero-fee WhatsApp orders, and list products from just
                  $3/item or $12/month via EcoCash, InnBucks, or Paynow.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Link
                  href="/pay-ecocash"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#f5a623] px-5 py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>Pay EcoCash (0788723331)</span>
                </Link>
                <Link
                  href="/business/signin"
                  className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Business Sign In
                </Link>
              </div>
            </div>
          </section>

          {/* ZimBusiness News */}
          <section id="news" className="mx-auto max-w-[1280px] px-3 py-10 sm:px-4">
            <div className="flex items-end justify-between gap-4 border-b border-[#e5e7eb] pb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
                  <Newspaper className="h-3.5 w-3.5 text-[#f5a623]" />
                  <span>ZimBusiness News</span>
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1a0b2e]">
                  Latest Business &amp; Market Stories
                </h2>
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3b0a66] hover:underline"
              >
                <span>All ZimBusiness stories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {leadNews && (
              <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <Link
                  href={`/news/${leadNews.slug}`}
                  className="group overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white lg:col-span-7"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-[#1a0b2e]">
                    <img
                      src={leadNews.image}
                      alt={leadNews.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 text-xs font-bold">
                      <span className="rounded-full bg-[#3b0a66] px-2.5 py-0.5 text-white">
                        {leadNews.category}
                      </span>
                      <span className="text-[#64748b]">{leadNews.readMinutes} min read</span>
                    </div>
                    <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#1a0b2e] group-hover:text-[#3b0a66]">
                      {leadNews.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
                      {leadNews.summary}
                    </p>
                    <p className="mt-4 text-xs font-bold text-[#3b0a66]">Read full report →</p>
                  </div>
                </Link>

                <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                  {sideNews.map((article) => (
                    <Link
                      key={article.id}
                      href={`/news/${article.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-[#e5e7eb] bg-white p-5 transition hover:border-[#3b0a66]/40"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-[#3b0a66]">{article.category}</span>
                          <span className="text-[#64748b]">{article.readMinutes} min read</span>
                        </div>
                        <h4 className="mt-2 text-base font-extrabold leading-snug text-[#1a0b2e] group-hover:text-[#3b0a66]">
                          {article.title}
                        </h4>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748b]">
                          {article.summary}
                        </p>
                      </div>
                      <span className="mt-3 text-xs font-bold text-[#3b0a66]">Read story →</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
