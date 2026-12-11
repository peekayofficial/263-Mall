"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  Droplets,
  Plus,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";

type EssentialTab = "zesa" | "airtime" | "data" | "tv" | "water";

function EssentialsContent() {
  const params = useSearchParams();
  const { signedInUser, refreshSession } = useApp();

  const initialTab = (params.get("tab") as EssentialTab) || "zesa";
  const [tab, setTab] = useState<EssentialTab>(initialTab);
  const [accountNumber, setAccountNumber] = useState("");
  const [amountUsd, setAmountUsd] = useState(10);
  const [vendingConfigured, setVendingConfigured] = useState(false);
  const [providerError, setProviderError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Saved meter & reminder inputs
  const [meterLabel, setMeterLabel] = useState("");
  const [remTitle, setRemTitle] = useState("");
  const [remCategory, setRemCategory] = useState<"Electricity" | "Airtime" | "Internet" | "DStv" | "Water">("Electricity");
  const [remDay, setRemDay] = useState("1");

  useEffect(() => {
    fetch("/api/essentials")
      .then((r) => r.json())
      .then((d: { vendingConfigured?: boolean }) => {
        setVendingConfigured(Boolean(d.vendingConfigured));
      })
      .catch(() => undefined);
  }, []);

  const handleUtilitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setProviderError("");
    try {
      const res = await fetch("/api/essentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: tab,
          accountNumber,
          amountUsd,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setProviderError(
          data.error ||
            "Authorised vending provider integration is required before confirming utility purchases."
        );
      }
    } catch {
      setProviderError("Could not reach vending gateway.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveMeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumber.trim()) return;
    await fetch("/api/auth/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_meter",
        meterLabel: meterLabel || "Home Meter",
        meterProvider:
          tab === "zesa"
            ? "ZESA / ZETDC"
            : tab === "water"
            ? "Harare Water"
            : tab === "tv"
            ? "DStv"
            : "Econet",
        accountNumber,
      }),
    });
    setMeterLabel("");
    await refreshSession();
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    await fetch("/api/auth/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_reminder",
        reminderTitle: remTitle,
        reminderCategory: remCategory,
        dayOfMonth: Number(remDay),
      }),
    });
    setRemTitle("");
    await refreshSession();
  };

  const toggleReminder = async (reminderId: string) => {
    await fetch("/api/auth/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_reminder", reminderId }),
    });
    await refreshSession();
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-8 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold text-amber-800">
            263 Mall · Everyday Essentials &amp; Payments
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#1a0b2e] sm:text-3xl">
            Pay Bills, Electricity &amp; Airtime
          </h1>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            vendingConfigured
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-800 border border-amber-200"
          }`}
        >
          {vendingConfigured
            ? "Vending API Connected"
            : "Provider Integration Required for Live Vending"}
        </span>
      </div>

      {/* Utility Selector Tabs */}
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { id: "zesa" as const, label: "ZESA Electricity", icon: Zap },
          { id: "airtime" as const, label: "Airtime", icon: Smartphone },
          { id: "data" as const, label: "Data Bundles", icon: Wifi },
          { id: "tv" as const, label: "DStv / GOtv", icon: Tv },
          { id: "water" as const, label: "Water Bills", icon: Droplets },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setProviderError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
              tab === id
                ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                : "border-[#e5e7eb] bg-white text-[#1a0b2e]"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Main Utility Payment Card */}
        <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-extrabold text-[#1a0b2e]">
            {tab === "zesa" && "Buy ZESA / ZETDC Prepaid Electricity"}
            {tab === "airtime" && "Buy Econet, NetOne or Telecel Airtime"}
            {tab === "data" && "Buy Mobile Data & Wi-Fi Bundles"}
            {tab === "tv" && "Pay DStv / GOtv Subscription"}
            {tab === "water" && "Pay Council Water & Rates"}
          </h2>

          <form onSubmit={handleUtilitySubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1a0b2e]">
                {tab === "zesa"
                  ? "ZESA Meter Number"
                  : tab === "tv"
                  ? "Smartcard / IUC Number"
                  : tab === "water"
                  ? "Council Account Number"
                  : "Mobile Number (077 / 078 / 071 / 073)"}
              </label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder={tab === "zesa" ? "e.g. 1420..." : "Enter number"}
                className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1a0b2e]">Amount (USD)</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[5, 10, 20, 30, 50].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountUsd(amt)}
                    className={`rounded-xl border px-4 py-2 font-mono text-sm font-bold ${
                      amountUsd === amt
                        ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                        : "border-[#e5e7eb] bg-[#f8fafc] text-[#1a0b2e]"
                    }`}
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>

            {providerError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold">Integration Required (No Simulated Tokens)</p>
                  <p className="mt-0.5 leading-relaxed">{providerError}</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#f5a623] py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
            >
              {submitting ? "Checking Provider..." : `Continue to Payment ($${amountUsd} USD)`}
            </button>
          </form>

          {signedInUser && (
            <form
              onSubmit={handleSaveMeter}
              className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#e5e7eb] pt-4"
            >
              <input
                type="text"
                placeholder="Label (e.g. Home Meter)"
                value={meterLabel}
                onChange={(e) => setMeterLabel(e.target.value)}
                className="flex-1 rounded-xl border border-[#cbd5e1] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl border border-[#3b0a66] px-3 py-2 text-xs font-bold text-[#3b0a66]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Save Meter / Account</span>
              </button>
            </form>
          )}
        </div>

        {/* Saved Meters & Monthly Essentials Reminders */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5">
            <h3 className="text-sm font-extrabold text-[#1a0b2e]">Saved Meters &amp; Accounts</h3>
            {!signedInUser ? (
              <p className="mt-2 text-xs text-[#64748b]">
                <Link href="/account" className="font-bold text-[#3b0a66] underline">
                  Sign in
                </Link>{" "}
                to save ZESA meter numbers and utility accounts for faster repeat bills.
              </p>
            ) : (signedInUser.savedMeters || []).length === 0 ? (
              <p className="mt-2 text-xs text-[#64748b]">No saved meter numbers yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {signedInUser.savedMeters.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAccountNumber(m.accountNumber)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#e5e7eb] bg-[#f8fafc] px-3 py-2 text-left text-xs hover:border-[#3b0a66]"
                  >
                    <div>
                      <p className="font-bold text-[#1a0b2e]">{m.label}</p>
                      <p className="text-[11px] text-[#64748b]">{m.provider}</p>
                    </div>
                    <span className="font-mono font-bold text-[#3b0a66]">{m.accountNumber}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#f5a623]" />
              <h3 className="text-sm font-extrabold text-[#1a0b2e]">
                Monthly Essentials Reminders
              </h3>
            </div>
            {!signedInUser ? (
              <p className="mt-2 text-xs text-[#64748b]">
                Sign in on your{" "}
                <Link href="/account" className="font-bold text-[#3b0a66] underline">
                  Account
                </Link>{" "}
                to schedule ZESA, airtime, and DStv reminders.
              </p>
            ) : (
              <>
                <form onSubmit={handleAddReminder} className="mt-3 space-y-2">
                  <input
                    type="text"
                    placeholder="e.g. Buy monthly ZESA"
                    value={remTitle}
                    onChange={(e) => setRemTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#cbd5e1] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={remCategory}
                      onChange={(e) =>
                        setRemCategory(
                          e.target.value as
                            | "Electricity"
                            | "Airtime"
                            | "Internet"
                            | "DStv"
                            | "Water"
                        )
                      }
                      className="rounded-xl border border-[#cbd5e1] bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="Electricity">Electricity</option>
                      <option value="Airtime">Airtime</option>
                      <option value="Internet">Internet</option>
                      <option value="DStv">DStv</option>
                      <option value="Water">Water</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      max="28"
                      value={remDay}
                      onChange={(e) => setRemDay(e.target.value)}
                      placeholder="Day of month"
                      className="rounded-xl border border-[#cbd5e1] px-2.5 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#3b0a66] py-2 text-xs font-bold text-white"
                  >
                    Add Reminder
                  </button>
                </form>

                <div className="mt-3 space-y-2">
                  {(signedInUser.reminders || []).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl border border-[#e5e7eb] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1a0b2e]">{r.title}</p>
                        <p className="text-[11px] text-[#64748b]">
                          {r.category} · Day {r.dayOfMonth}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleReminder(r.id)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          r.enabled
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {r.enabled ? "On" : "Off"}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function EssentialsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Suspense fallback={<div className="flex-1 p-10 text-center text-sm">Loading...</div>}>
        <EssentialsContent />
      </Suspense>
      <Footer />
    </div>
  );
}
