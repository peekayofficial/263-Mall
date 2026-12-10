"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Smartphone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { EcoCashShortcutBox } from "@/components/EcoCashShortcutBox";
import { ECOCASH_PAY_NUMBER, getPlanById, SERVICE_CATEGORIES } from "@/lib/plans";
import { ListingPlanId, PaymentIntent } from "@/lib/types";

export default function PayEcoCashShortcutPage() {
  const router = useRouter();
  const { signedInBusiness, refreshSession } = useApp();

  const [selectedPlan, setSelectedPlan] = useState<ListingPlanId>("business_listing");
  const [ecoCashMode, setEcoCashMode] = useState<"express" | "direct">("express");
  const [payerNumber, setPayerNumber] = useState("");
  const [txnRef, setTxnRef] = useState("");

  // Optional registration fields if not signed in
  const [bizName, setBizName] = useState("");
  const [category, setCategory] = useState("Printing & Signage");
  const [city, setCity] = useState("Harare");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIntent, setActiveIntent] = useState<PaymentIntent | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const plan = getPlanById(selectedPlan);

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
          receipt?: { reference: string };
        };
        if (data.status === "paid" && data.receipt) {
          await refreshSession();
          setConfirmedRef(data.receipt.reference);
          setActiveIntent(null);
        } else if (data.status === "failed" || data.status === "cancelled") {
          setError(`EcoCash payment was ${data.status}. Try again or send directly to ${ECOCASH_PAY_NUMBER}.`);
          setActiveIntent(null);
        }
      } catch {
        // retry
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [activeIntent, refreshSession]);

  const ensureAuthenticated = async (): Promise<boolean> => {
    if (signedInBusiness) return true;
    const regRes = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: bizName,
        category,
        city,
        phone: whatsappNumber || payerNumber,
        whatsappNumber: whatsappNumber || payerNumber,
        email,
        password,
      }),
    });
    const regData = (await regRes.json()) as { error?: string };
    if (!regRes.ok) {
      setError(regData.error || "Could not create your business account.");
      return false;
    }
    await refreshSession();
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const ok = await ensureAuthenticated();
      if (!ok) return;

      if (ecoCashMode === "express") {
        const initRes = await fetch("/api/payments/ecocash/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: selectedPlan,
            phone: payerNumber,
          }),
        });
        const initData = (await initRes.json()) as {
          error?: string;
          intent?: PaymentIntent;
        };
        if (!initRes.ok || !initData.intent) {
          setError(initData.error || "Could not initiate EcoCash payment.");
          return;
        }
        setActiveIntent(initData.intent);
        return;
      }

      // Direct transfer confirmation
      const payRes = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          method: "EcoCash",
          payerAccount: payerNumber,
          transactionRef: txnRef,
        }),
      });
      const payData = (await payRes.json()) as {
        error?: string;
        receipt?: { reference: string };
      };
      if (!payRes.ok || !payData.receipt) {
        setError(payData.error || "Could not record EcoCash payment.");
        return;
      }

      await refreshSession();
      setConfirmedRef(payData.receipt.reference);
    } catch {
      setError("Network error completing your EcoCash shortcut.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSandbox = async () => {
    if (!activeIntent) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/payments/ecocash/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intentId: activeIntent.id, transactionRef: txnRef }),
      });
      const data = (await res.json()) as {
        error?: string;
        receipt?: { reference: string };
      };
      if (!res.ok || !data.receipt) {
        setError(data.error || "Failed to confirm EcoCash sandbox payment.");
        return;
      }
      await refreshSession();
      setConfirmedRef(data.receipt.reference);
      setActiveIntent(null);
    } catch {
      setError("Network error confirming EcoCash.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 sm:p-8">
          <div className="border-b border-[#e5e7eb] pb-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-bold text-[#0A2472]">
              <Smartphone className="h-3.5 w-3.5 text-[#1d4ed8]" />
              <span>EcoCash Payment Gateway &amp; Express Shortcut ({ECOCASH_PAY_NUMBER})</span>
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1a0b2e] sm:text-3xl">
              Pay via EcoCash to List Your Business
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Push an instant EcoCash PIN prompt to your phone via Paynow, or send directly to{" "}
              <strong>{ECOCASH_PAY_NUMBER}</strong> (Print Circuit · 263 Mall).
            </p>
          </div>

          {confirmedRef ? (
            <div className="mt-6 rounded-2xl border border-[#15803d]/30 bg-[#15803d]/5 p-6">
              <div className="flex items-center gap-2 text-base font-extrabold text-[#15803d]">
                <CheckCircle2 className="h-5 w-5" />
                <span>Business Listed &amp; EcoCash Payment Confirmed!</span>
              </div>
              <p className="mt-2 font-mono text-xs text-[#1a0b2e]">
                Receipt Reference: {confirmedRef} · Paid ${plan.priceUsd}.00 via EcoCash
              </p>
              <button
                type="button"
                onClick={() => router.push("/business/dashboard")}
                className="mt-5 rounded-xl bg-[#3b0a66] px-6 py-3 text-sm font-bold text-white"
              >
                Open Merchant Dashboard →
              </button>
            </div>
          ) : activeIntent ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-[#1d4ed8]/30 bg-[#eff6ff] p-6 text-sm text-[#1e3a8a]">
                <div className="flex items-center gap-2 text-base font-extrabold text-[#0A2472]">
                  {activeIntent.mode === "paynow_live" && (
                    <Loader2 className="h-5 w-5 animate-spin text-[#1d4ed8]" />
                  )}
                  <span>
                    {activeIntent.mode === "paynow_live"
                      ? "Check Your Phone for the EcoCash PIN Prompt"
                      : "EcoCash Express Ready (Sandbox / Direct Mode)"}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed">{activeIntent.instructions}</p>
                <p className="mt-3 font-mono text-xs font-bold">
                  Reference: {activeIntent.reference} · Mobile: {activeIntent.phone} · Amount: $
                  {activeIntent.amountUsd.toFixed(2)}
                </p>
              </div>

              {activeIntent.mode === "sandbox_demo" && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleConfirmSandbox}
                  className="w-full rounded-xl bg-[#15803d] py-3.5 text-sm font-extrabold text-white transition hover:bg-[#166534] disabled:opacity-60"
                >
                  {loading
                    ? "Activating Listing..."
                    : `Complete EcoCash Payment ($${activeIntent.amountUsd.toFixed(2)}) & List`}
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveIntent(null)}
                className="w-full rounded-xl border border-[#e5e7eb] py-2.5 text-xs font-bold text-[#475569]"
              >
                Back / Use Direct {ECOCASH_PAY_NUMBER} Transfer
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
                  1. Select Business Listing Package
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      "business_listing",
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
                        className={`rounded-xl border p-3.5 text-left transition ${
                          selectedPlan === id
                            ? "border-[#3b0a66] bg-[#3b0a66]/5"
                            : "border-[#e5e7eb] bg-white hover:border-[#3b0a66]/40"
                        }`}
                      >
                        <p className="text-xs font-extrabold text-[#1a0b2e]">{p.name}</p>
                        <p className="mt-1 font-mono text-lg font-black text-[#3b0a66]">
                          ${p.priceUsd}
                          <span className="text-[11px] font-normal text-[#64748b]">
                            {p.billingCycle === "monthly" ? "/mo" : " once"}
                          </span>
                        </p>
                        <p className="mt-1 text-[11px] text-[#64748b]">{p.badge}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
                  2. Choose EcoCash Payment Option
                </p>
                <div className="grid grid-cols-2 rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setEcoCashMode("express")}
                    className={`rounded-lg py-2.5 transition ${
                      ecoCashMode === "express" ? "bg-[#0A2472] text-white" : "text-[#475569]"
                    }`}
                  >
                    EcoCash Express PIN Push (Gateway)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEcoCashMode("direct")}
                    className={`rounded-lg py-2.5 transition ${
                      ecoCashMode === "direct" ? "bg-[#0A2472] text-white" : "text-[#475569]"
                    }`}
                  >
                    Direct Transfer to {ECOCASH_PAY_NUMBER}
                  </button>
                </div>

                {ecoCashMode === "direct" && (
                  <div className="mt-3">
                    <EcoCashShortcutBox
                      amountUsd={plan.priceUsd}
                      planName={plan.name}
                      businessName={signedInBusiness?.name || bizName}
                    />
                  </div>
                )}
              </div>

              {!signedInBusiness && (
                <div className="rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
                    3. Your Business Details
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Business Name *"
                      value={bizName}
                      onChange={(e) => setBizName(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                    />
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                    >
                      {SERVICE_CATEGORIES.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="City (e.g. Harare) *"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Business WhatsApp Number *"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Sign-In Email *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Create Password (min 6 chars) *"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className={ecoCashMode === "express" ? "sm:col-span-2" : ""}>
                  <label className="block text-xs font-bold text-[#1a0b2e]">
                    Your EcoCash Number (077 / 078) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 077 123 4567"
                    value={payerNumber}
                    onChange={(e) => setPayerNumber(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                  />
                </div>
                {ecoCashMode === "direct" && (
                  <div>
                    <label className="block text-xs font-bold text-[#1a0b2e]">
                      EcoCash Approval / Txn Code (from SMS)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MP261210.1305"
                      value={txnRef}
                      onChange={(e) => setTxnRef(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#f5a623] py-3.5 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011] disabled:opacity-60"
              >
                {loading
                  ? "Connecting to EcoCash Gateway..."
                  : ecoCashMode === "express"
                  ? `Pay $${plan.priceUsd}.00 via EcoCash Prompt (Gateway)`
                  : `Confirm $${plan.priceUsd}.00 Direct EcoCash Payment & List`}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
