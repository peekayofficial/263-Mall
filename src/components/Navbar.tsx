"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Menu, ShoppingBag, Store, X } from "lucide-react";
import { useApp } from "./AppProvider";
import { CartDrawer } from "./CartDrawer";
import { ServiceQuoteModal } from "./ServiceQuoteModal";

export function Navbar() {
  const { currency, setCurrency, cart, setCartOpen, signedInBusiness } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e6e0ee] bg-white/95 backdrop-blur-md">
        <div className="zim-stripe h-[3px] w-full" />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/zimmall-logo.png"
              alt="ZimMall — Shop. Discover. Connect."
              className="h-10 w-auto object-contain sm:h-11"
            />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#3f3350] md:flex">
            <Link href="/#products" className="transition hover:text-[#4a0e78]">
              Products
            </Link>
            <Link href="/#services" className="transition hover:text-[#4a0e78]">
              Services
            </Link>
            <Link href="/businesses" className="transition hover:text-[#4a0e78]">
              Businesses
            </Link>
            <Link href="/news" className="transition hover:text-[#4a0e78]">
              ZimBusiness News
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="hidden items-center rounded-lg border border-[#e6e0ee] bg-[#faf9fc] p-0.5 text-xs font-bold sm:flex"
              aria-label="Display currency"
            >
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`rounded-md px-2.5 py-1 transition ${
                  currency === "USD"
                    ? "bg-[#3b0a66] text-white"
                    : "text-[#5b516a] hover:text-[#1a0b2e]"
                }`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => setCurrency("ZiG")}
                className={`rounded-md px-2.5 py-1 transition ${
                  currency === "ZiG"
                    ? "bg-[#3b0a66] text-white"
                    : "text-[#5b516a] hover:text-[#1a0b2e]"
                }`}
              >
                ZiG
              </button>
            </div>

            {signedInBusiness ? (
              <Link
                href="/business/dashboard"
                className="hidden items-center gap-2 rounded-lg border border-[#3b0a66]/20 bg-[#3b0a66]/5 px-3 py-2 text-xs font-bold text-[#3b0a66] transition hover:bg-[#3b0a66]/10 sm:inline-flex"
              >
                <Store className="h-3.5 w-3.5" />
                <span>{signedInBusiness.name}</span>
              </Link>
            ) : (
              <Link
                href="/business/signin"
                className="hidden items-center gap-2 rounded-lg border border-[#e6e0ee] bg-white px-3.5 py-2 text-xs font-bold text-[#1a0b2e] transition hover:border-[#3b0a66] hover:text-[#3b0a66] sm:inline-flex"
              >
                <Building2 className="h-3.5 w-3.5 text-[#3b0a66]" />
                <span>Business Sign In</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-lg bg-[#3b0a66] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#240540]"
            >
              <ShoppingBag className="h-4 w-4 text-[#f5a623]" />
              <span className="hidden sm:inline">Order Basket</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f5a623] px-1.5 text-[11px] font-extrabold text-[#1a0b2e]">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e6e0ee] text-[#1a0b2e] md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#e6e0ee] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold">
              <Link href="/#products" onClick={() => setMobileOpen(false)} className="py-1">
                Products
              </Link>
              <Link href="/#services" onClick={() => setMobileOpen(false)} className="py-1">
                Services
              </Link>
              <Link href="/businesses" onClick={() => setMobileOpen(false)} className="py-1">
                Businesses
              </Link>
              <Link href="/news" onClick={() => setMobileOpen(false)} className="py-1">
                ZimBusiness News
              </Link>
              <div className="flex items-center justify-between border-t border-[#e6e0ee] pt-3">
                <div className="flex items-center gap-1 rounded-lg border border-[#e6e0ee] p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`rounded-md px-2.5 py-1 ${
                      currency === "USD" ? "bg-[#3b0a66] text-white" : "text-[#5b516a]"
                    }`}
                  >
                    USD
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("ZiG")}
                    className={`rounded-md px-2.5 py-1 ${
                      currency === "ZiG" ? "bg-[#3b0a66] text-white" : "text-[#5b516a]"
                    }`}
                  >
                    ZiG
                  </button>
                </div>
                <Link
                  href={signedInBusiness ? "/business/dashboard" : "/business/signin"}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#f5a623] px-3.5 py-2 text-xs font-extrabold text-[#1a0b2e]"
                >
                  {signedInBusiness ? "My Dashboard" : "Business Sign In"}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
      <ServiceQuoteModal />
    </>
  );
}
