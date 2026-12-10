"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Menu, MessageCircle, ShoppingBag, Smartphone, Store, X } from "lucide-react";
import { useApp } from "./AppProvider";
import { BrandLogo } from "./BrandLogo";
import { CartDrawer } from "./CartDrawer";
import { ServiceQuoteModal } from "./ServiceQuoteModal";

export function Navbar() {
  const { currency, setCurrency, cart, setCartOpen, signedInBusiness } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white">
        {/* Top Utility Bar (Shop263 style) */}
        <div className="border-b border-[#e5e7eb] bg-white">
          <div className="mx-auto flex h-[34px] max-w-[1280px] items-center justify-between px-3 text-xs text-[#475569] sm:px-4">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[#1a0b2e]">🇿🇼 Made for Zimbabwe</span>
              <span className="hidden h-3 w-px bg-[#e5e7eb] sm:inline-block" />
              <a
                href="mailto:sales@printcircuit.co.zw"
                className="hidden hover:text-[#3b0a66] sm:inline"
              >
                sales@printcircuit.co.zw
              </a>
              <span className="hidden h-3 w-px bg-[#e5e7eb] md:inline-block" />
              <span className="hidden md:inline">WhatsApp +263 78 872 3331</span>
            </div>

            <div className="flex items-center gap-3">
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
                <span>EcoCash Pay: 0788723331</span>
              </Link>
              <a
                href="https://wa.me/263788723331"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#15803d] hover:underline"
                title="WhatsApp 263 Mall / Print Circuit"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
        <div className="zim-stripe h-[2px] w-full" />

        {/* Main 64px Navigation Bar */}
        <div className="border-b border-[#e5e7eb] bg-white">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-3 sm:px-4">
            <div className="flex items-center gap-8">
              <Link href="/" className="shrink-0">
                <BrandLogo />
              </Link>

              <nav className="hidden items-center gap-6 text-[14px] font-medium text-[#475569] lg:flex">
                <Link href="/" className="transition hover:text-[#3b0a66]">
                  Home
                </Link>
                <Link href="/#shops" className="transition hover:text-[#3b0a66]">
                  Shops
                </Link>
                <Link href="/#products" className="transition hover:text-[#3b0a66]">
                  Products
                </Link>
                <Link href="/#services" className="transition hover:text-[#3b0a66]">
                  Services
                </Link>
                <Link href="/businesses" className="transition hover:text-[#3b0a66]">
                  Directory
                </Link>
                <Link href="/news" className="transition hover:text-[#3b0a66]">
                  ZimBusiness News
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {signedInBusiness ? (
                <Link
                  href="/business/dashboard"
                  className="hidden items-center gap-1.5 rounded-lg border border-[#3b0a66]/25 bg-[#3b0a66]/5 px-3 py-2 text-xs font-bold text-[#3b0a66] transition hover:bg-[#3b0a66]/10 sm:inline-flex"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>{signedInBusiness.name}</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/business/signin"
                    className="hidden rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-bold text-[#1a0b2e] transition hover:border-[#3b0a66] hover:text-[#3b0a66] sm:inline-flex"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/business/signin?mode=register"
                    className="hidden items-center gap-1.5 rounded-lg bg-[#f5a623] px-3.5 py-2 text-xs font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011] md:inline-flex"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    <span>List Your Business</span>
                  </Link>
                </>
              )}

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
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-1">
                Home
              </Link>
              <Link href="/#shops" onClick={() => setMobileOpen(false)} className="py-1">
                Shops
              </Link>
              <Link href="/#products" onClick={() => setMobileOpen(false)} className="py-1">
                Products
              </Link>
              <Link href="/#services" onClick={() => setMobileOpen(false)} className="py-1">
                Services
              </Link>
              <Link href="/businesses" onClick={() => setMobileOpen(false)} className="py-1">
                Business Directory
              </Link>
              <Link href="/news" onClick={() => setMobileOpen(false)} className="py-1">
                ZimBusiness News
              </Link>
              <div className="mt-2 flex gap-2 border-t border-[#e5e7eb] pt-3">
                <Link
                  href={signedInBusiness ? "/business/dashboard" : "/business/signin"}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-[#e5e7eb] py-2 text-center text-xs font-bold"
                >
                  {signedInBusiness ? "Merchant Dashboard" : "Business Sign In"}
                </Link>
                <Link
                  href="/business/signin?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#f5a623] py-2 text-center text-xs font-extrabold text-[#1a0b2e]"
                >
                  List Your Business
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
