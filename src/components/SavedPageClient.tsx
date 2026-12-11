"use client";

import React from "react";
import Link from "next/link";
import { BadgeCheck, Heart, MapPin, ShoppingBag, Trash2 } from "lucide-react";
import { formatMoney } from "@/lib/plans";
import { Business, Product } from "@/lib/types";
import { useApp } from "./AppProvider";

export function SavedPageClient({
  businesses,
  products,
}: {
  businesses: Omit<Business, "passwordHash">[];
  products: Product[];
}) {
  const { savedProductIds, savedBusinessIds, toggleSaved, addToCart, currency } = useApp();

  const savedProducts = products.filter((p) => savedProductIds.includes(p.id));
  const savedBusinesses = businesses.filter((b) => savedBusinessIds.includes(b.id));

  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-3 py-8 sm:px-4">
      <h1 className="text-2xl font-extrabold text-[#1a0b2e]">Saved Items &amp; Shops</h1>
      <p className="mt-1 text-sm text-[#64748b]">
        Quick access to your favourite Zimbabwean products and local suppliers.
      </p>

      {/* Saved Products */}
      <section className="mt-8">
        <h2 className="text-base font-extrabold text-[#1a0b2e]">
          Saved Products ({savedProducts.length})
        </h2>
        {savedProducts.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center">
            <Heart className="mx-auto h-7 w-7 text-[#cbd5e1]" />
            <p className="mt-2 text-sm font-bold text-[#1a0b2e]">No saved products yet</p>
            <p className="mt-1 text-xs text-[#64748b]">
              Tap the heart icon on any product in 263 Mall to bookmark it here.
            </p>
            <Link
              href="/#products"
              className="mt-4 inline-block rounded-xl bg-[#3b0a66] px-4 py-2 text-xs font-bold text-white"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {savedProducts.map((product) => {
              const biz = businesses.find((b) => b.id === product.businessId);
              if (!biz) return null;
              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white"
                >
                  <div className="relative aspect-[4/3] bg-[#f3eeff]">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSaved("product", product.id)}
                      className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-red-500"
                      aria-label="Remove saved product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <Link
                      href={`/businesses/${biz.slug}`}
                      className="text-[11px] font-bold text-[#3b0a66]"
                    >
                      {biz.name}
                    </Link>
                    <h3 className="mt-1 line-clamp-2 text-xs font-extrabold text-[#1a0b2e]">
                      {product.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="font-mono text-sm font-black text-[#1a0b2e]">
                        {formatMoney(product.priceUsd, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(product, biz)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#3b0a66] px-2.5 py-1.5 text-[11px] font-bold text-white"
                      >
                        <ShoppingBag className="h-3 w-3 text-[#f5a623]" />
                        <span>Order</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Businesses */}
      <section className="mt-10">
        <h2 className="text-base font-extrabold text-[#1a0b2e]">
          Saved Businesses ({savedBusinesses.length})
        </h2>
        {savedBusinesses.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#1a0b2e]">No saved businesses yet</p>
            <Link
              href="/businesses"
              className="mt-3 inline-block rounded-xl border border-[#e5e7eb] px-4 py-2 text-xs font-bold text-[#3b0a66]"
            >
              Explore Businesses
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedBusinesses.map((biz) => (
              <div
                key={biz.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#e5e7eb] bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                    style={{ backgroundColor: biz.accentColor }}
                  >
                    {biz.logoInitials}
                  </div>
                  <div>
                    <Link
                      href={`/businesses/${biz.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-extrabold text-[#1a0b2e] hover:text-[#3b0a66]"
                    >
                      <span>{biz.name}</span>
                      {biz.verified && <BadgeCheck className="h-3.5 w-3.5 text-[#15803d]" />}
                    </Link>
                    <p className="flex items-center gap-1 text-xs text-[#64748b]">
                      <MapPin className="h-3 w-3" />
                      <span>
                        {biz.suburb}, {biz.city}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSaved("business", biz.id)}
                  className="rounded-lg border border-[#e5e7eb] p-2 text-red-500"
                  aria-label="Remove saved business"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
