"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, Smartphone, X } from "lucide-react";
import { ECOCASH_PAY_NUMBER, getPlanById } from "@/lib/plans";
import {
  Business,
  ListingPlanId,
  PaymentIntent,
  PaymentMethod,
  PaymentReceipt,
  Product,
} from "@/lib/types";
import { EcoCashShortcutBox } from "./EcoCashShortcutBox";

interface PayListingModalProps {
  open: boolean;
  onClose: () => void;
  defaultPlanId: ListingPlanId;
  pendingProductId?: string;
  pendingProductTitle?: string;
  onSuccess: (payload: {
    receipt: PaymentReceipt;
    business: Omit<Business, "passwordHash">;
    products: Product[];
  }) => void;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: "EcoCash", label: "EcoCash Express", hint: "Your EcoCash mobile (077 / 078)" },
  { id: "InnBucks", label: "InnBucks", hint: "InnBucks registered mobile number" },
  { id: "Paynow Card / ZimSwitch", label: "Paynow (Card / ZimSwitch)", hint: "Last 4 digits or email ref" },
  { id: "Bank Transfer", label: "Bank Transfer (ZiG / USD)", hint: "Bank transfer reference" },
];

export function PayListingModal({
  open,
  onClose,
  defaultPlanId,
  pendingProductId,
  pendingProductTitle,
  onSuccess,
}: PayListingModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<ListingPlanId>(defaultPlanId);
  const [method, setMethod] = useState<PaymentMethod>("EcoCash");
  const [ecoCashMode, setEcoCashMode] = useState<"express" | "direct">("express");
  const [payerAccount, setPayerAccount] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [activeIntent, setActiveIntent] = useState<PaymentIntent | null>(null);

  // Poll live Paynow EcoCash Express Checkout
  useEffect(() => {
    if (!activeIntent || activeIntent.mode !== "paynow_live" || activeIntent.status !== "pending") {
      return;
    }

    const timer = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/payments/ecocash/status?intentId=${encodeURIComponent(activeIntent.id)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          status?: string;
          receipt?: PaymentReceipt;
          business?: Omit<Business, "passwordHash">;
          products?: Product[];
        };
        if (data.status === "paid" && data.receipt && data.business && data.products) {
          setReceipt(data.receipt);
          setActiveIntent(null);
          onSuccess({
            receipt: data.receipt,
            business: data.business,
            products: data.products,
          });
        } else if (data.status === "failed" || data.status === "cancelled") {
          setError(`EcoCash transaction was ${data.status}. Please try again.`);
          setActiveIntent(null);
        }
      } catch {
        // retry on next interval
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [activeIntent, onSuccess]);

  if (!open) return null;

  const plan = getPlanById(selectedPlan);
  const activeHint = PAYMENT_METHODS.find((m) => m.id === method)?.hint || "Account reference";

  const handleEcoCashExpress = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/payments/ecocash/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          phone: payerAccount,
          productId: selectedPlan === "pay_per_item" ? pendingProductId : undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        intent?: PaymentIntent;
      };
      if (!res.ok || !data.intent) {
        setError(data.error || "Could not start EcoCash prompt.");
        return;
      }
      setActiveIntent(data.intent);
    } catch {
      setError("Network error connecting to EcoCash gateway.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSandbox = async () => {
    if (!activeIntent) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/payments/ecocash/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intentId: activeIntent.id, transactionRef }),
      });
      const data = (await res.json()) as {
        error?: string;
        status?: string;
        receipt?: PaymentReceipt;
        business?: Omit<Business, "passwordHash">;
        products?: Product[];
      };
      if (!res.ok || !data.receipt || !data.business || !data.products) {
        setError(data.error || "Could not confirm sandbox payment.");
        return;
      }
      setReceipt(data.receipt);
      setActiveIntent(null);
      onSuccess({
        receipt: data.receipt,
        business: data.business,
        products: data.products,
      });
    } catch {
      setError("Network error confirming payment.");
    } finally {
      setLoading(false);
    }
  };

  const handleDirectPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          method,
          payerAccount,
          transactionRef,
          productId: selectedPlan === "pay_per_item" ? pendingProductId : undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        receipt?: PaymentReceipt;
        business?: Omit<Business, "passwordHash">;
        products?: Product[];
      };
      if (!res.ok || !data.receipt || !data.business || !data.products) {
        setError(data.error || "Payment failed.");
        return;
      }
      setReceipt(data.receipt);
      onSuccess({
        receipt: data.receipt,
        business: data.business,
        products: data.products,
      });
    } catch {
      setError("Network error processing payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e6e0ee] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#e6e0ee] pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
              263 Mall Listing Fee Checkout
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#1a0b2e]">
              {pendingProductTitle
                ? `Publish "${pendingProductTitle}"`
                : `Activate ${plan.name}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#e6e0ee] p-1.5 text-[#5b516a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {receipt ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#15803d]/30 bg-[#15803d]/5 p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#15803d]">
                <CheckCircle2 className="h-5 w-5" />
                <span>Payment Confirmed · Listing Active!</span>
              </div>
              <div className="mt-3 space-y-1 font-mono text-xs text-[#2c1f3d]">
                <p>Receipt Ref: {receipt.reference}</p>
                <p>Amount Paid: ${receipt.amountUsd.toFixed(2)} USD</p>
                <p>
                  Method: {receipt.method} ({receipt.payerAccount})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#3b0a66] py-3 text-sm font-bold text-white"
            >
              Return to Dashboard
            </button>
          </div>
        ) : activeIntent ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#1d4ed8]/30 bg-[#eff6ff] p-4 text-xs text-[#1e3a8a]">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0A2472]">
                {activeIntent.mode === "paynow_live" && (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1d4ed8]" />
                )}
                <span>
                  {activeIntent.mode === "paynow_live"
                    ? "Check Your Phone for EcoCash PIN Prompt"
                    : "EcoCash Sandbox / Direct Confirmation"}
                </span>
              </div>
              <p className="mt-2 leading-relaxed">{activeIntent.instructions}</p>
              <p className="mt-2 font-mono font-bold">
                Ref: {activeIntent.reference} · Number: {activeIntent.phone} · $
                {activeIntent.amountUsd.toFixed(2)}
              </p>
            </div>

            {activeIntent.mode === "sandbox_demo" && (
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmSandbox}
                className="w-full rounded-xl bg-[#15803d] py-3 text-sm font-extrabold text-white transition hover:bg-[#166534] disabled:opacity-60"
              >
                {loading
                  ? "Confirming..."
                  : `Complete EcoCash Payment ($${activeIntent.amountUsd.toFixed(2)})`}
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveIntent(null)}
              className="w-full rounded-xl border border-[#e6e0ee] py-2.5 text-xs font-bold text-[#5b516a]"
            >
              Change Number / Use Direct {ECOCASH_PAY_NUMBER}
            </button>
          </div>
        ) : (
          <form
            onSubmit={
              method === "EcoCash" && ecoCashMode === "express"
                ? handleEcoCashExpress
                : handleDirectPay
            }
            className="mt-5 space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-[#1a0b2e]">
                Choose Listing Fee Option
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(
                  [
                    "business_listing",
                    "pay_per_item",
                    "starter",
                    "growth",
                    "featured_mall",
                  ] as ListingPlanId[]
                ).map((id) => {
                  const p = getPlanById(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedPlan(id)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        selectedPlan === id
                          ? "border-[#3b0a66] bg-[#3b0a66]/5"
                          : "border-[#e6e0ee] bg-white hover:border-[#3b0a66]/40"
                      }`}
                    >
                      <p className="text-[11px] font-extrabold text-[#1a0b2e]">{p.name}</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-[#3b0a66]">
                        ${p.priceUsd}{" "}
                        <span className="text-[10px] font-normal text-[#5b516a]">
                          {p.billingCycle === "monthly" ? "/mo" : "once-off"}
                        </span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1a0b2e]">Payment Method</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      method === m.id
                        ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                        : "border-[#e6e0ee] bg-[#faf9fc] text-[#1a0b2e]"
                    }`}
                  >
                    {m.id.includes("Card") || m.id.includes("Bank") ? (
                      <CreditCard className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Smartphone className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="truncate">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {method === "EcoCash" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 rounded-xl border border-[#e6e0ee] bg-[#faf9fc] p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setEcoCashMode("express")}
                    className={`rounded-lg py-2 transition ${
                      ecoCashMode === "express" ? "bg-[#0A2472] text-white" : "text-[#5b516a]"
                    }`}
                  >
                    Push PIN Prompt (Paynow)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEcoCashMode("direct")}
                    className={`rounded-lg py-2 transition ${
                      ecoCashMode === "direct" ? "bg-[#0A2472] text-white" : "text-[#5b516a]"
                    }`}
                  >
                    Send to {ECOCASH_PAY_NUMBER}
                  </button>
                </div>

                {ecoCashMode === "direct" && (
                  <EcoCashShortcutBox amountUsd={plan.priceUsd} planName={plan.name} />
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className={method === "EcoCash" && ecoCashMode === "express" ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-bold text-[#1a0b2e]">{activeHint}</label>
                <input
                  type="text"
                  required
                  value={payerAccount}
                  onChange={(e) => setPayerAccount(e.target.value)}
                  placeholder="e.g. 077 123 4567"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>

              {!(method === "EcoCash" && ecoCashMode === "express") && (
                <div>
                  <label className="block text-xs font-bold text-[#1a0b2e]">
                    EcoCash / Payment Ref (optional)
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="e.g. MP261210.1402"
                    className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                  />
                </div>
              )}
            </div>

            {error && <p className="text-xs font-bold text-red-600">{error}</p>}

            <div className="flex items-center justify-between rounded-xl bg-[#faf9fc] px-4 py-3 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#5b516a]">
                <ShieldCheck className="h-4 w-4 text-[#15803d]" />
                <span>Total Listing Fee</span>
              </span>
              <span className="font-mono text-base font-extrabold text-[#1a0b2e]">
                ${plan.priceUsd}.00 USD
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#f5a623] py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011] disabled:opacity-60"
            >
              {loading
                ? "Connecting to EcoCash..."
                : method === "EcoCash" && ecoCashMode === "express"
                ? `Send $${plan.priceUsd}.00 EcoCash Prompt to Phone`
                : `Confirm $${plan.priceUsd}.00 Payment & Publish`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
