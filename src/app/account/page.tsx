"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  LogOut,
  MapPin,
  Shield,
  ShoppingBag,
  Store,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/AppProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { HARARE_SUBURBS, SERVICE_CATEGORIES, ZIM_PROVINCES } from "@/lib/plans";

export default function AccountPage() {
  const router = useRouter();
  const { signedInUser, signedInBusiness, refreshSession, setLocationModalOpen } = useApp();

  const [authTab, setAuthTab] = useState<"welcome" | "signin">("welcome");
  const [selectedRole, setSelectedRole] = useState<"buyer" | "seller">("buyer");

  // Registration state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [province, setProvince] = useState("Harare");
  const [city, setCity] = useState("Harare");
  const [suburb, setSuburb] = useState("Avondale");
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState("Printing & Signage");
  const [businessAddress, setBusinessAddress] = useState("");
  const [verificationDocRef, setVerificationDocRef] = useState("");

  // Sign-in state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          role: selectedRole,
          name,
          email,
          phone,
          password,
          province,
          city,
          suburb,
          businessName,
          businessCategory,
          businessAddress,
          verificationDocRef,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      await refreshSession();
      if (selectedRole === "seller") {
        router.push("/business/dashboard");
      } else {
        setNotice("Welcome to 263 Mall! Your buyer account is active.");
      }
    } catch {
      setError("Network error registering account.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      await refreshSession();
    } catch {
      setError("Network error signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchMode = async (mode: "buyer" | "seller") => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "switch_mode",
          mode,
        }),
      });
      if (res.ok) {
        await refreshSession();
        if (mode === "seller") {
          router.push("/business/dashboard");
        } else {
          setNotice("Switched to Buyer Mode.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    await refreshSession();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-3 py-8 sm:px-4">
        {signedInUser ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3b0a66] text-base font-extrabold text-[#f5a623]">
                    {signedInUser.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-xl font-extrabold text-[#1a0b2e]">{signedInUser.name}</h1>
                    <p className="text-xs text-[#64748b]">
                      {signedInUser.email} · {signedInUser.phone} ·{" "}
                      <span className="font-bold text-[#3b0a66]">
                        Active: {signedInUser.activeMode === "seller" ? "Seller Mode" : "Buyer Mode"}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5e7eb] px-4 py-2 text-xs font-bold text-[#475569] hover:text-red-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {notice && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{notice}</span>
                </div>
              )}

              {/* Switch between Buyer and Seller on the same account */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSwitchMode("buyer")}
                  className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                    signedInUser.activeMode === "buyer"
                      ? "border-[#3b0a66] bg-[#3b0a66]/5"
                      : "border-[#e5e7eb] bg-white"
                  }`}
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#1a0b2e]">Buyer Mode</p>
                    <p className="text-xs text-[#64748b]">
                      Shop products, save favourites &amp; track orders
                    </p>
                  </div>
                  <ShoppingBag className="h-5 w-5 text-[#3b0a66]" />
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSwitchMode("seller")}
                  className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                    signedInUser.activeMode === "seller"
                      ? "border-[#3b0a66] bg-[#3b0a66]/5"
                      : "border-[#e5e7eb] bg-white"
                  }`}
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#1a0b2e]">Seller Mode</p>
                    <p className="text-xs text-[#64748b]">
                      {signedInBusiness
                        ? `Manage ${signedInBusiness.name}`
                        : "Open your 263 Mall seller dashboard"}
                    </p>
                  </div>
                  <Store className="h-5 w-5 text-[#f5a623]" />
                </button>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Link
                  href="/orders"
                  className="rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-4 text-xs font-bold text-[#1a0b2e] hover:border-[#3b0a66]"
                >
                  Order History &amp; Tracking →
                </Link>
                <Link
                  href="/essentials"
                  className="rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-4 text-xs font-bold text-[#1a0b2e] hover:border-[#3b0a66]"
                >
                  Saved ZESA Meters &amp; Reminders →
                </Link>
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="flex items-center justify-between rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-4 text-left text-xs font-bold text-[#1a0b2e] hover:border-[#3b0a66]"
                >
                  <span>
                    Location: {signedInUser.suburb}, {signedInUser.city}
                  </span>
                  <MapPin className="h-4 w-4 text-[#3b0a66]" />
                </button>
              </div>

              {signedInUser.role === "admin" && (
                <div className="mt-5">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A2472] px-4 py-2.5 text-xs font-bold text-white"
                  >
                    <Shield className="h-4 w-4 text-[#f5a623]" />
                    <span>Open Platform Admin Dashboard</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <BrandLogo />
              <h1 className="mt-5 text-2xl font-extrabold text-[#1a0b2e] sm:text-3xl">
                Welcome to 263 Mall
              </h1>
              <p className="mt-1.5 max-w-md text-sm text-[#64748b]">
                Your marketplace. Your community. Everything in one place. Browse freely or create
                one account for both buying and selling.
              </p>

              <div className="mt-5 grid w-full max-w-sm grid-cols-2 rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("welcome");
                    setError("");
                  }}
                  className={`rounded-lg py-2 ${
                    authTab === "welcome" ? "bg-[#3b0a66] text-white" : "text-[#475569]"
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("signin");
                    setError("");
                  }}
                  className={`rounded-lg py-2 ${
                    authTab === "signin" ? "bg-[#3b0a66] text-white" : "text-[#475569]"
                  }`}
                >
                  Sign In
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
                {error}
              </div>
            )}

            {authTab === "welcome" ? (
              <form onSubmit={handleRegister} className="mt-6 space-y-5">
                <div>
                  <p className="text-center text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
                    How would you like to use 263 Mall?
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRole("buyer")}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        selectedRole === "buyer"
                          ? "border-[#3b0a66] bg-[#3b0a66]/5"
                          : "border-[#e5e7eb] bg-white"
                      }`}
                    >
                      <ShoppingBag className="mt-0.5 h-5 w-5 shrink-0 text-[#3b0a66]" />
                      <div>
                        <p className="text-sm font-extrabold text-[#1a0b2e]">I&apos;m a Buyer</p>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                          Shop products, find services and connect with nearby suppliers.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedRole("seller")}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        selectedRole === "seller"
                          ? "border-[#3b0a66] bg-[#3b0a66]/5"
                          : "border-[#e5e7eb] bg-white"
                      }`}
                    >
                      <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#f5a623]" />
                      <div>
                        <p className="text-sm font-extrabold text-[#1a0b2e]">I&apos;m a Seller</p>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                          Register my business, list products and reach customers.
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile / WhatsApp Number *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (min 6 chars) *"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {ZIM_PROVINCES.filter((p) => p !== "All provinces").map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="City *"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] px-3 py-2.5 text-sm"
                    />
                    <select
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      className="rounded-xl border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm"
                    >
                      {HARARE_SUBURBS.filter((s) => s !== "All suburbs").map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedRole === "seller" && (
                  <div className="space-y-3 rounded-2xl border border-[#e5e7eb] bg-[#f8fafc] p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
                      Seller &amp; Verification Details
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Business Name *"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                      />
                      <select
                        value={businessCategory}
                        onChange={(e) => setBusinessCategory(e.target.value)}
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
                        placeholder="Physical Shop Address"
                        value={businessAddress}
                        onChange={(e) => setBusinessAddress(e.target.value)}
                        className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Registration / ID Ref (for verification)"
                        value={verificationDocRef}
                        onChange={(e) => setVerificationDocRef(e.target.value)}
                        className="rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f5a623] py-3.5 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>
                    {loading
                      ? "Creating Account..."
                      : selectedRole === "seller"
                      ? "Create Seller Account & Open Dashboard"
                      : "Continue as Buyer"}
                  </span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="mx-auto mt-6 max-w-md space-y-4">
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3b0a66] py-3 text-sm font-bold text-white"
                >
                  <span>{loading ? "Signing in..." : "Sign In"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-center text-xs text-[#64748b]">
                  Business owner?{" "}
                  <Link href="/business/signin" className="font-bold text-[#3b0a66] underline">
                    Use Business Sign-In Portal
                  </Link>
                </p>
              </form>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
