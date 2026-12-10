"use client";

import React, { useState } from "react";
import { CheckCircle2, CreditCard, ShieldCheck, Smartphone, X } from "lucide-react";
import { ECOCASH_PAY_NUMBER, getPlanById } from "@/lib/plans";
import { Business, ListingPlanId, PaymentMethod, PaymentReceipt, Product } from "@/lib/types";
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
  { id: "EcoCash", label: `EcoCash (${ECOCASH_PAY_NUMBER})`, hint: "Your EcoCash mobile number (e.g. 077 123 4567)" },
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
  const [payerAccount, setPayerAccount] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);

  if (!open) return null;

  const plan = getPlanById(selectedPlan);
  const activeHint = PAYMENT_METHODS.find((m) => m.id === method)?.hint || "Account reference";

  const handlePay = async (e: React.FormEvent) => {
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
                <p>Method: {receipt.method} ({receipt.payerAccount})</p>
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
        ) : (
          <form onSubmit={handlePay} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1a0b2e]">Choose Listing Fee Option</label>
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
              <EcoCashShortcutBox amountUsd={plan.priceUsd} planName={plan.name} />
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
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
              {loading ? "Confirming Payment..." : `Confirm $${plan.priceUsd}.00 Payment & Publish`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
