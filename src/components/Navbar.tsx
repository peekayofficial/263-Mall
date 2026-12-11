"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  MapPin,
  Menu,
  ShoppingBag,
  Smartphone,
  User,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { BrandLogo } from "./BrandLogo";
import { CartDrawer } from "./CartDrawer";
import { LocationModal } from "./LocationModal";
import { ServiceQuoteModal } from "./ServiceQuoteModal";

export function Navbar() {
  const {
    currency,
    setCurrency,
    cart,
    setCartOpen,
    signedInBusiness,
    signedInUser,
    location,
    setLocationModalOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const locationLabel =
    location.city === "All cities"
      ? "All Zimbabwe"
      : location.suburb && location.suburb !== "All suburbs"
      ? `${location.suburb}, ${location.city}`
      : `${location.city}, Zimbabwe`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white">
        {/* Top Utility Bar */}
        <div className="border-b border-[#e5e7eb] bg-white">
          <div className="mx-auto flex h-[34px] max-w-[1280px] items-center justify-between px-3 text-xs text-[#475569] sm:px-4">
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="inline-flex items-center gap-1.5 font-bold text-[#1a0b2e] hover:text-[#3b0a66]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#3b0a66]" />
              <span>{locationLabel}</span>
              <ChevronDown className="h-3 w-3 text-[#64748b]" />
            </button>

            <div className="flex items-center gap-2.5">
              <div
                className="flex items-center rounded-md border border-[#e5e7eb] bg-[#f7f7f8] p-0.5 text-[11px] font-bold"
                aria-label="Display currency"
              >
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`rounded px-2 py-0.5 transition ${
                    currency === "USD"
                      ? "bg-[#3b0a66] text-white"
                      : "text-[#475569] hover:text-[#1a0b2e]"
                  }`}
                >
                  USD
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("ZiG")}
                  className={`rounded px-2 py-0.5 transition ${
                    currency === "ZiG"
                      ? "bg-[#3b0a66] text-white"
                      : "text-[#475569] hover:text-[#1a0b2e]"
                  }`}
                >
                  ZiG
                </button>
              </div>
              <Link
                href="/pay-ecocash"
                className="hidden items-center gap-1 rounded-md bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-bold text-[#0A2472] hover:bg-[#dbeafe] sm:inline-flex"
              >
                <Smartphone className="h-3 w-3 text-[#1d4ed8]" />
                <span>EcoCash: 0788723331</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="zim-stripe h-[2px] w-full" />

        {/* Main 64px Navigation Bar */}
        <div className="border-b border-[#e5e7eb] bg-white">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-3 sm:px-4">
            <div className="flex items-center gap-7">
              <Link href="/" className="shrink-0">
                <BrandLogo />
              </Link>

              <nav className="hidden items-center gap-5 text-[13.5px] font-semibold text-[#475569] lg:flex">
                <Link href="/" className="transition hover:text-[#3b0a66]">
                  Home
                </Link>
                <Link href="/#products" className="transition hover:text-[#3b0a66]">
                  Shopping
                </Link>
                <Link
                  href="/essentials"
                  className="inline-flex items-center gap-1 text-[#0A2472] transition hover:text-[#3b0a66]"
                >
                  <Zap className="h-3.5 w-3.5 text-[#f5a623]" />
                  <span>Pay &amp; Recharge</span>
                </Link>
                <Link href="/businesses" className="transition hover:text-[#3b0a66]">
                  Businesses
                </Link>
                <Link href="/#services" className="transition hover:text-[#3b0a66]">
                  Services
                </Link>
                <Link href="/news" className="transition hover:text-[#3b0a66]">
                  News
                </Link>
                <Link href="/orders" className="transition hover:text-[#3b0a66]">
                  Orders
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={signedInBusiness ? "/business/dashboard" : "/account"}
                className="hidden items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-bold text-[#1a0b2e] transition hover:border-[#3b0a66] sm:inline-flex"
              >
                <User className="h-3.5 w-3.5 text-[#3b0a66]" />
                <span>
                  {signedInBusiness
                    ? signedInBusiness.name
                    : signedInUser
                    ? signedInUser.name.split(" ")[0]
                    : "Account"}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative inline-flex items-center gap-1.5 rounded-lg bg-[#3b0a66] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#240540]"
              >
                <ShoppingBag className="h-4 w-4 text-[#f5a623]" />
                <span className="hidden sm:inline">Basket</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f5a623] px-1.5 text-[11px] font-extrabold text-[#1a0b2e]">
                  {totalItems}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5e7eb] text-[#1a0b2e] lg:hidden"
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-b border-[#e5e7eb] bg-white px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-2.5 text-sm font-semibold text-[#1a0b2e]">
              <Link href="/essentials" onClick={() => setMobileOpen(false)} className="py-1 text-[#0A2472]">
                ⚡ Pay &amp; Recharge (ZESA, Airtime, Bills)
              </Link>
              <Link href="/businesses" onClick={() => setMobileOpen(false)} className="py-1">
                Businesses &amp; Shops
              </Link>
              <Link href="/#services" onClick={() => setMobileOpen(false)} className="py-1">
                Services Marketplace
              </Link>
              <Link href="/news" onClick={() => setMobileOpen(false)} className="py-1">
                ZimBusiness News
              </Link>
              <Link href="/pay-ecocash" onClick={() => setMobileOpen(false)} className="py-1 text-[#1d4ed8]">
                EcoCash Business Shortcut (0788723331)
              </Link>
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
      <ServiceQuoteModal />
      <LocationModal />
    </>
  );
}
