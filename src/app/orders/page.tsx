"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, PackageCheck, Truck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { formatMoney } from "@/lib/plans";
import { OrderLead, OrderStatus } from "@/lib/types";

interface BuyerOrder extends OrderLead {
  businessName: string;
}

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "dispatched", label: "Dispatched" },
  { key: "delivered", label: "Delivered" },
];

function getStepIndex(status: OrderStatus): number {
  if (status === "sent_to_whatsapp" || status === "pending") return 0;
  if (status === "contacted" || status === "confirmed") return 1;
  if (status === "processing") return 2;
  if (status === "dispatched") return 3;
  if (status === "completed" || status === "delivered") return 4;
  return 0;
}

export default function OrdersTrackingPage() {
  const { signedInUser, currency } = useApp();
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { orders: BuyerOrder[] };
          setOrders(data.orders || []);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [signedInUser]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-3 py-8 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1a0b2e]">Your Orders &amp; Tracking</h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Track product orders and service inquiries from Pending through Delivery.
            </p>
          </div>
          <Link
            href="/#products"
            className="rounded-xl bg-[#3b0a66] px-4 py-2.5 text-xs font-bold text-white"
          >
            Shop Products
          </Link>
        </div>

        {!signedInUser ? (
          <div className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center">
            <PackageCheck className="mx-auto h-9 w-9 text-[#3b0a66]" />
            <h2 className="mt-3 text-lg font-extrabold text-[#1a0b2e]">
              Sign in to view your order history
            </h2>
            <p className="mt-1 text-xs text-[#64748b]">
              Your account links orders placed with your phone number or signed-in profile.
            </p>
            <Link
              href="/account"
              className="mt-4 inline-block rounded-xl bg-[#f5a623] px-5 py-2.5 text-xs font-extrabold text-[#1a0b2e]"
            >
              Sign In or Create Buyer Account
            </Link>
          </div>
        ) : loading ? (
          <div className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center text-sm text-[#64748b]">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white p-8 text-center">
            <Clock className="mx-auto h-8 w-8 text-[#cbd5e1]" />
            <p className="mt-2 text-sm font-bold text-[#1a0b2e]">No orders recorded yet</p>
            <p className="mt-1 text-xs text-[#64748b]">
              Orders you place via the Order Basket appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((ord) => {
              const currentIdx = getStepIndex(ord.status);
              return (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-[#e5e7eb] bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1f5f9] pb-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#3b0a66]">{ord.id}</span>
                      <p className="text-base font-extrabold text-[#1a0b2e]">
                        {ord.businessName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-black text-[#1a0b2e]">
                        {ord.totalUsd > 0 ? formatMoney(ord.totalUsd, currency) : "Quote"}
                      </p>
                      <p className="text-[11px] text-[#64748b]">
                        {new Date(ord.createdAt).toLocaleDateString()} ·{" "}
                        {ord.fulfillmentMethod === "pickup" ? "Collection" : "Delivery"}
                      </p>
                    </div>
                  </div>

                  {/* 5-Stage Tracking Timeline */}
                  <div className="mt-4 grid grid-cols-5 gap-1">
                    {STEPS.map((step, idx) => {
                      const reached = idx <= currentIdx;
                      return (
                        <div key={step.key} className="flex flex-col items-center text-center">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                              reached
                                ? "bg-[#15803d] text-white"
                                : "bg-[#f1f5f9] text-[#94a3b8]"
                            }`}
                          >
                            {idx === 3 ? (
                              <Truck className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                          </div>
                          <span
                            className={`mt-1 text-[10px] font-bold ${
                              reached ? "text-[#15803d]" : "text-[#94a3b8]"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <ul className="mt-4 space-y-1 text-xs text-[#475569]">
                    {ord.items.map((item, i) => (
                      <li key={i}>
                        • {item.title} ×{item.quantity}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
