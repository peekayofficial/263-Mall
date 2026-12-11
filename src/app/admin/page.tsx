"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Shield } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Business, OrderLead, PaymentReceipt, Product } from "@/lib/types";

interface AdminData {
  businesses: Omit<Business, "passwordHash">[];
  products: Product[];
  orders: OrderLead[];
  receipts: PaymentReceipt[];
  usersCount: number;
  reviewsCount: number;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setError(err.error || "Administrator access required.");
        return;
      }
      setData((await res.json()) as AdminData);
    } catch {
      setError("Failed to load admin console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin", { cache: "no-store" });
        if (!res.ok) {
          const err = (await res.json()) as { error?: string };
          if (active) setError(err.error || "Administrator access required.");
          return;
        }
        const payload = (await res.json()) as AdminData;
        if (active) setData(payload);
      } catch {
        if (active) setError("Failed to load admin console.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const toggleBusiness = async (businessId: string, field: "verified" | "featured", val: boolean) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, [field]: val }),
    });
    await load();
  };

  const toggleProductSponsored = async (productId: string, sponsored: boolean) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, sponsored }),
    });
    await load();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Shield className="h-6 w-6 text-[#3b0a66]" />
          <h1 className="text-2xl font-extrabold text-[#1a0b2e]">263 Mall Admin Oversight</h1>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-[#64748b]">Checking admin permissions...</p>
        ) : error || !data ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <p className="font-bold">{error || "Access denied."}</p>
            <p className="mt-1 text-xs">
              Sign in with the Print Circuit administrator account (`sales@printcircuit.co.zw`) on{" "}
              <Link href="/account" className="underline">
                Account
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
                <p className="text-xs font-bold text-[#64748b]">Businesses</p>
                <p className="mt-1 font-mono text-2xl font-black">{data.businesses.length}</p>
              </div>
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
                <p className="text-xs font-bold text-[#64748b]">Products</p>
                <p className="mt-1 font-mono text-2xl font-black">{data.products.length}</p>
              </div>
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
                <p className="text-xs font-bold text-[#64748b]">Orders</p>
                <p className="mt-1 font-mono text-2xl font-black">{data.orders.length}</p>
              </div>
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
                <p className="text-xs font-bold text-[#64748b]">Listing Receipts</p>
                <p className="mt-1 font-mono text-2xl font-black">{data.receipts.length}</p>
              </div>
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
                <p className="text-xs font-bold text-[#64748b]">Accounts / Reviews</p>
                <p className="mt-1 font-mono text-2xl font-black">
                  {data.usersCount} / {data.reviewsCount}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6">
              <h2 className="text-base font-extrabold text-[#1a0b2e]">
                Verify &amp; Manage Sellers
              </h2>
              <div className="mt-4 space-y-3">
                {data.businesses.map((biz) => (
                  <div
                    key={biz.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e7eb] p-4 text-xs"
                  >
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#1a0b2e]">
                        <span>{biz.name}</span>
                        {biz.verified && <BadgeCheck className="h-4 w-4 text-[#15803d]" />}
                      </p>
                      <p className="text-[#64748b]">
                        {biz.suburb}, {biz.city} · Plan: {biz.planId}
                        {biz.verificationDocRef ? ` · Doc Ref: ${biz.verificationDocRef}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => toggleBusiness(biz.id, "verified", !biz.verified)}
                        className={`rounded-lg px-3 py-1.5 font-bold ${
                          biz.verified
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#3b0a66] text-white"
                        }`}
                      >
                        {biz.verified ? "Verified ✓" : "Verify Seller"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBusiness(biz.id, "featured", !biz.featured)}
                        className={`rounded-lg border px-3 py-1.5 font-bold ${
                          biz.featured
                            ? "border-amber-300 bg-amber-50 text-amber-800"
                            : "border-[#e5e7eb] text-[#475569]"
                        }`}
                      >
                        {biz.featured ? "Featured ★" : "Feature"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6">
              <h2 className="text-base font-extrabold text-[#1a0b2e]">
                Sponsored Products Control
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {data.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e7eb] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#1a0b2e]">{prod.title}</p>
                      <p className="text-[#64748b]">
                        ${prod.priceUsd} · {prod.views || 0} views
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProductSponsored(prod.id, !prod.sponsored)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 font-bold ${
                        prod.sponsored
                          ? "bg-[#f5a623] text-[#1a0b2e]"
                          : "border border-[#e5e7eb] text-[#475569]"
                      }`}
                    >
                      {prod.sponsored ? "Sponsored" : "Boost"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
