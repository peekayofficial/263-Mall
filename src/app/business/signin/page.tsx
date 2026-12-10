"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Lock, Smartphone, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { SERVICE_CATEGORIES } from "@/lib/plans";

function BusinessSignInContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { refreshSession, signedInBusiness } = useApp();

  const initialMode = params.get("mode") === "register" ? "register" : "signin";
  const [mode, setMode] = useState<"signin" | "register">(initialMode);

  // Sign in fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Printing & Signage");
  const [city, setCity] = useState("Harare");
  const [address, setAddress] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [tagline, setTagline] = useState("");
  const [website, setWebsite] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (signedInBusiness) {
      router.replace("/business/dashboard");
    }
  }, [signedInBusiness, router]);

  const handleSignIn = async (e: React.FormEvent, overrideEmail?: string, overridePassword?: string) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: overrideEmail ?? email,
          password: overridePassword ?? password,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      await refreshSession();
      router.push("/business/dashboard");
    } catch {
      setError("Network error signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          city,
          address,
          phone: whatsappNumber,
          whatsappNumber,
          tagline,
          website,
          email: regEmail,
          password: regPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      await refreshSession();
      router.push("/business/dashboard");
    } catch {
      setError("Network error registering your business.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left Value Proposition */}
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b0a66]/10 px-3 py-1 text-xs font-bold text-[#3b0a66]">
            <Sparkles className="h-3.5 w-3.5 text-[#f5a623]" />
            <span>263 Mall Merchant Portal</span>
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1a0b2e]">
            Grow your Zimbabwean business online
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5b516a]">
            Sign in to manage your storefront, capture direct WhatsApp client inquiries, and pay a
            simple listing fee to publish your products in the 263 Mall marketplace.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-[#2c1f3d]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>Free business directory profile &amp; service listings to attract clients</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>Pay only $3/product or from $12/month via EcoCash, InnBucks, or Paynow</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>Zero commissions taken on your buyer WhatsApp orders</span>
            </li>
          </ul>

          {/* Instant Demo Access for Print Circuit */}
          <div className="mt-8 rounded-2xl border border-[#3b0a66]/20 bg-white p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
              Quick Owner Access · Pre-Listed Anchor Store
            </p>
            <p className="mt-1 text-sm font-bold text-[#1a0b2e]">
              Print Circuit (printcircuit.co.zw)
            </p>
            <p className="mt-1 font-mono text-xs text-[#5b516a]">
              sales@printcircuit.co.zw · Avondale, Harare
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={(e) => handleSignIn(e, "sales@printcircuit.co.zw", "printcircuit2026")}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3b0a66] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#240540]"
            >
              <Lock className="h-3.5 w-3.5 text-[#f5a623]" />
              <span>Sign In as Print Circuit</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href="/pay-ecocash"
            className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#1d4ed8]/25 bg-[#eff6ff] p-4 text-xs font-bold text-[#0A2472] transition hover:bg-[#dbeafe]"
          >
            <span className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#1d4ed8]" />
              <span>Express Shortcut: Pay EcoCash on 0788723331 &amp; List</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        {/* Right Auth Card */}
        <div className="rounded-2xl border border-[#e6e0ee] bg-white p-6 sm:p-8 lg:col-span-7">
          <div className="grid grid-cols-2 rounded-xl border border-[#e6e0ee] bg-[#faf9fc] p-1 text-sm font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError("");
              }}
              className={`rounded-lg py-2.5 transition ${
                mode === "signin" ? "bg-[#3b0a66] text-white" : "text-[#5b516a]"
              }`}
            >
              Business Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-lg py-2.5 transition ${
                mode === "register" ? "bg-[#3b0a66] text-white" : "text-[#5b516a]"
              }`}
            >
              Register New Business
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
              {error}
            </div>
          )}

          {mode === "signin" ? (
            <form onSubmit={handleSignIn} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">Business Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sales@yourbusiness.co.zw"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f5a623] px-5 py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011] disabled:opacity-60"
              >
                <Building2 className="h-4 w-4" />
                <span>{loading ? "Signing in..." : "Sign In to Merchant Dashboard"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#1a0b2e]">Business Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Harare Tech Supplies"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                >
                  {SERVICE_CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Harare"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#1a0b2e]">Business Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, suburb, city"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">
                  WhatsApp Order Number *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+263 77 000 0000"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">Website (optional)</label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yourbusiness.co.zw"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#1a0b2e]">Short Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="What your business is best known for"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">Sign-In Email *</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="owner@business.co.zw"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1a0b2e]">
                  Password (min 6 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create password"
                  className="mt-1.5 w-full rounded-xl border border-[#e6e0ee] px-3.5 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f5a623] px-5 py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011] disabled:opacity-60"
                >
                  <Building2 className="h-4 w-4" />
                  <span>{loading ? "Creating Storefront..." : "List My Business on 263 Mall"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function BusinessSignInPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Suspense fallback={<div className="flex-1 p-10 text-center text-sm">Loading portal...</div>}>
        <BusinessSignInContent />
      </Suspense>
      <Footer />
    </div>
  );
}
