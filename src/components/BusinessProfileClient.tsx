"use client";

import React from "react";
import {
  BadgeCheck,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import { buildWhatsAppUrl, formatMoney } from "@/lib/plans";
import { Business, Product, Service } from "@/lib/types";
import { useApp } from "./AppProvider";

export function BusinessProfileClient({
  business,
  products,
  services,
}: {
  business: Omit<Business, "passwordHash">;
  products: Product[];
  services: Service[];
}) {
  const { currency, addToCart, openServiceInquiry } = useApp();

  return (
    <main className="flex-1">
      {/* Storefront Header */}
      <section className="border-b border-[#e6e0ee] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
                style={{ backgroundColor: business.accentColor }}
              >
                {business.logoInitials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#1a0b2e] sm:text-3xl">
                    {business.name}
                  </h1>
                  {business.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#15803d]/10 px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      <span>Verified Merchant</span>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-[#3b0a66]">{business.tagline}</p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#5b516a]">{business.description}</p>

            <div className="mt-6 grid gap-3 rounded-2xl border border-[#e6e0ee] bg-[#faf9fc] p-5 text-xs text-[#3f3350] sm:grid-cols-2">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3b0a66]" />
                <span>{business.address}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#3b0a66]" />
                <span>{business.hours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#3b0a66]" />
                <span>
                  {business.phone}
                  {business.secondaryPhone ? ` / ${business.secondaryPhone}` : ""}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#3b0a66]" />
                <span>{business.email}</span>
              </p>
              {business.website && (
                <p className="flex items-center gap-2 sm:col-span-2">
                  <Globe className="h-4 w-4 shrink-0 text-[#3b0a66]" />
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#3b0a66] underline"
                  >
                    {business.website}
                  </a>
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  business.whatsappNumber,
                  `Hello ${business.name}, I'm reaching out from your 263 Mall storefront.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803d] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href={`mailto:${business.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#e6e0ee] bg-white px-5 py-3 text-sm font-bold text-[#1a0b2e] transition hover:border-[#3b0a66]"
              >
                <Mail className="h-4 w-4 text-[#3b0a66]" />
                <span>Email {business.email}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/11] overflow-hidden rounded-2xl border border-[#e6e0ee] bg-[#240540]">
              <img
                src={business.coverImage || "/images/hero-printcircuit.jpg"}
                alt={business.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-extrabold text-[#1a0b2e]">
          Products from {business.name} ({products.length})
        </h2>
        {products.length === 0 ? (
          <p className="mt-3 text-sm text-[#5b516a]">
            No products listed yet — contact {business.name} directly for custom orders or
            explore their services below.
          </p>
        ) : (
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#e6e0ee] bg-white"
              >
                <div className="aspect-[16/10] bg-[#f4f1f8]">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-bold text-[#3b0a66]">{product.category}</span>
                  <h3 className="mt-1 text-base font-extrabold text-[#1a0b2e]">{product.title}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#5b516a]">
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
                      onClick={() => addToCart(product, business)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b0a66] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#f5a623]" />
                      <span>{product.quoteOnly ? "Add to Quote" : "Order"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Services */}
      <section className="border-t border-[#e6e0ee] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h2 className="text-xl font-extrabold text-[#1a0b2e]">
            Services by {business.name} ({services.length})
          </h2>
          {services.length === 0 ? (
            <p className="mt-3 text-sm text-[#5b516a]">No services added yet.</p>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="flex flex-col rounded-2xl border border-[#e6e0ee] bg-[#faf9fc] p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3b0a66]">
                      <Wrench className="h-3.5 w-3.5" />
                      <span>{srv.category}</span>
                    </span>
                    <span className="text-xs font-semibold text-[#5b516a]">{srv.turnaround}</span>
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-[#1a0b2e]">{srv.title}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#5b516a]">
                    {srv.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#e6e0ee] pt-4">
                    <span className="font-mono text-sm font-bold text-[#1a0b2e]">
                      {srv.startingPriceUsd
                        ? `From ${formatMoney(srv.startingPriceUsd, currency)}`
                        : "Custom Quote"}
                    </span>
                    <button
                      type="button"
                      onClick={() => openServiceInquiry(srv, business)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-4 py-2 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Request via WhatsApp</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
