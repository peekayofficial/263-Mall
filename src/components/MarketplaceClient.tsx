"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Clock,
  MapPin,
  MessageCircle,
  Newspaper,
  Search,
  ShoppingBag,
  Sparkles,
  Wrench,
} from "lucide-react";
import { buildWhatsAppUrl, formatMoney, PRODUCT_CATEGORIES, SERVICE_CATEGORIES } from "@/lib/plans";
import { Business, NewsArticle, Product, Service } from "@/lib/types";
import { useApp } from "./AppProvider";

interface MarketplaceClientProps {
  businesses: Omit<Business, "passwordHash">[];
  products: Product[];
  services: Service[];
  news: NewsArticle[];
}

export function MarketplaceClient({
  businesses,
  products,
  services,
  news,
}: MarketplaceClientProps) {
  const { currency, addToCart, openServiceInquiry } = useApp();
  const [search, setSearch] = useState("");
  const [productCat, setProductCat] = useState<string>("All");
  const [serviceCat, setServiceCat] = useState<string>("All");

  const bizById = useMemo(() => {
    const map = new Map<string, Omit<Business, "passwordHash">>();
    for (const b of businesses) map.set(b.id, b);
    return map;
  }, [businesses]);

  const printCircuit = businesses.find((b) => b.slug === "print-circuit") || businesses[0];

  const q = search.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCat !== "All" && p.category !== productCat) return false;
      if (!q) return true;
      const biz = bizById.get(p.businessId);
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [products, productCat, q, bizById]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      if (serviceCat !== "All" && s.category !== serviceCat) return false;
      if (!q) return true;
      const biz = bizById.get(s.businessId);
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [services, serviceCat, q, bizById]);

  const leadNews = news[0];
  const sideNews = news.slice(1, 4);

  return (
    <main className="flex-1">
      {/* Split Editorial Hero */}
      <section className="border-b border-[#e6e0ee] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3b0a66]/20 bg-[#3b0a66]/5 px-3 py-1 text-xs font-bold text-[#3b0a66]">
              <Sparkles className="h-3.5 w-3.5 text-[#f5a623]" />
              <span>Zimbabwe&apos;s Marketplace · Zero Buyer Order Fees</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1a0b2e] sm:text-5xl sm:leading-[1.08]">
              Order products via WhatsApp.{" "}
              <span className="text-[#4a0e78]">Discover local services.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5b516a]">
              Shop verified Zimbabwean businesses with zero checkout fees, book trusted services
              directly, or sign in as a business to attract clients and pay to list your products
              online.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b516a]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search business cards, solar kits, signage, websites..."
                  className="w-full rounded-xl border border-[#e6e0ee] bg-[#faf9fc] py-3 pl-10 pr-4 text-sm font-medium text-[#1a0b2e] outline-none transition focus:border-[#3b0a66] focus:bg-white"
                />
              </div>
              <Link
                href="/business/signin"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f5a623] px-5 py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
              >
                <Building2 className="h-4 w-4" />
                <span>List Your Business</span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#5b516a]">
              <span>✓ Free for buyers — direct WhatsApp orders</span>
              <span>✓ Verified businesses across Zimbabwe</span>
              <span>✓ Live USD &amp; ZiG pricing</span>
            </div>
          </div>

          {printCircuit && (
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#e6e0ee] bg-[#faf9fc]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#240540]">
                  <img
                    src="/images/hero-printcircuit.jpg"
                    alt="Print Circuit Studio Harare"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#1a0b2e]/90 px-3 py-1 text-[11px] font-bold text-white">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#f5a623]" />
                    <span>Featured Partner · Avondale</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#1a0b2e]">{printCircuit.name}</h2>
                      <p className="text-xs font-medium text-[#5b516a]">{printCircuit.tagline}</p>
                    </div>
                    <span className="rounded-lg bg-[#3b0a66] px-2.5 py-1 text-[11px] font-bold text-[#f5a623]">
                      printcircuit.co.zw
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-[#5b516a]">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#3b0a66]" />
                      <span>{printCircuit.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#3b0a66]" />
                      <span>{printCircuit.hours}</span>
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/businesses/${printCircuit.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3b0a66] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#240540]"
                    >
                      <span>Visit Print Circuit Store</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        printCircuit.whatsappNumber,
                        "Hello Print Circuit, I found your store on ZimMall and would like to inquire."
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#15803d]/30 bg-[#15803d]/10 px-3.5 py-2 text-xs font-bold text-[#15803d] transition hover:bg-[#15803d]/15"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Products Marketplace */}
      <section id="products" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e6e0ee] pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
              Direct WhatsApp Checkout · $0 Buyer Fee
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1a0b2e] sm:text-3xl">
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
                    : "border border-[#e6e0ee] bg-white text-[#5b516a] hover:border-[#3b0a66]/40 hover:text-[#1a0b2e]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#e6e0ee] bg-white p-10 text-center">
            <p className="text-sm font-bold text-[#1a0b2e]">No matching products found</p>
            <p className="mt-1 text-xs text-[#5b516a]">
              Try clearing your search or switching category.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const biz = bizById.get(product.businessId);
              if (!biz) return null;
              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6e0ee] bg-white transition hover:border-[#3b0a66]/40"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#f4f1f8]">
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
                      <span className="text-[11px] font-medium text-[#5b516a]">{biz.city}</span>
                    </div>

                    <h3 className="mt-2 text-base font-extrabold leading-snug text-[#1a0b2e]">
                      {product.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#5b516a]">
                      {product.description}
                    </p>

                    <div className="mt-4 flex items-end justify-between border-t border-[#e6e0ee] pt-4">
                      <div>
                        <p className="font-mono text-lg font-bold text-[#1a0b2e]">
                          {product.quoteOnly
                            ? `From ${formatMoney(product.priceUsd, currency)}`
                            : formatMoney(product.priceUsd, currency)}
                        </p>
                        <p className="text-[11px] text-[#5b516a]">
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

      {/* Services Marketplace */}
      <section id="services" className="border-y border-[#e6e0ee] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#e6e0ee] pb-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
                Hire Trusted Professionals &amp; Studios
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1a0b2e] sm:text-3xl">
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
                      : "border border-[#e6e0ee] bg-[#faf9fc] text-[#5b516a] hover:text-[#1a0b2e]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((srv) => {
              const biz = bizById.get(srv.businessId);
              if (!biz) return null;
              return (
                <div
                  key={srv.id}
                  className="flex flex-col rounded-2xl border border-[#e6e0ee] bg-[#faf9fc] p-5 transition hover:border-[#3b0a66]/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-[#3b0a66] border border-[#e6e0ee]">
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
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#5b516a]">
                    {srv.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {srv.highlights.slice(0, 3).map((h) => (
                      <span
                        key={h}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5b516a] border border-[#e6e0ee]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#e6e0ee] pt-4">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#1a0b2e]">
                        {srv.startingPriceUsd
                          ? `From ${formatMoney(srv.startingPriceUsd, currency)}`
                          : "Custom Quote"}
                      </p>
                      <p className="text-[11px] text-[#5b516a]">{srv.turnaround}</p>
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

      {/* Listed Businesses Directory + Merchant CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
              Verified Directory
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1a0b2e]">
              Featured Zimbabwean Businesses
            </h2>
          </div>
          <Link
            href="/businesses"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3b0a66] hover:underline"
          >
            <span>View all {businesses.length} businesses</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {businesses.slice(0, 4).map((biz) => (
            <Link
              key={biz.id}
              href={`/businesses/${biz.slug}`}
              className="flex flex-col rounded-2xl border border-[#e6e0ee] bg-white p-5 transition hover:border-[#3b0a66]/50"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                  style={{ backgroundColor: biz.accentColor }}
                >
                  {biz.logoInitials}
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate text-sm font-extrabold text-[#1a0b2e]">
                    <span className="truncate">{biz.name}</span>
                    {biz.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-[#5b516a]">
                    {biz.category} · {biz.city}
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-[#5b516a]">
                {biz.tagline}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#3b0a66]">
                <span>Open Storefront</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>

        {/* Business Monetization Banner */}
        <div className="mt-8 grid items-center gap-6 rounded-2xl bg-[#240540] p-6 text-white sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-block rounded-full bg-[#f5a623] px-3 py-1 text-[11px] font-extrabold text-[#1a0b2e]">
              For Zimbabwean Businesses
            </span>
            <h3 className="mt-3 text-xl font-extrabold sm:text-2xl">
              List your business to get clients — and pay a small fee to publish products
            </h3>
            <p className="mt-2 max-w-2xl text-sm text-white/80">
              Sign in or register your business in 60 seconds. Get a public business &amp; services
              profile, receive zero-fee WhatsApp orders, and list products from just $3/item or
              $12/month via EcoCash, InnBucks, or Paynow.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              href="/business/signin"
              className="rounded-xl bg-[#f5a623] px-5 py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
            >
              Business Sign In
            </Link>
            <Link
              href="/business/signin?mode=register"
              className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Register Free
            </Link>
          </div>
        </div>
      </section>

      {/* ZimBusiness News */}
      <section id="news" className="border-t border-[#e6e0ee] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 border-b border-[#e6e0ee] pb-5">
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
            <div className="mt-7 grid gap-8 lg:grid-cols-12">
              <Link
                href={`/news/${leadNews.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#e6e0ee] bg-[#faf9fc] lg:col-span-7"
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
                    <span className="text-[#5b516a]">{leadNews.readMinutes} min read</span>
                  </div>
                  <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#1a0b2e] group-hover:text-[#3b0a66]">
                    {leadNews.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5b516a]">{leadNews.summary}</p>
                  <p className="mt-4 text-xs font-bold text-[#3b0a66]">
                    Read full report →
                  </p>
                </div>
              </Link>

              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                {sideNews.map((article) => (
                  <Link
                    key={article.id}
                    href={`/news/${article.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#e6e0ee] bg-[#faf9fc] p-5 transition hover:border-[#3b0a66]/40"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-[#3b0a66]">{article.category}</span>
                        <span className="text-[#5b516a]">{article.readMinutes} min read</span>
                      </div>
                      <h4 className="mt-2 text-base font-extrabold leading-snug text-[#1a0b2e] group-hover:text-[#3b0a66]">
                        {article.title}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5b516a]">
                        {article.summary}
                      </p>
                    </div>
                    <span className="mt-3 text-xs font-bold text-[#3b0a66]">
                      Read story →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
