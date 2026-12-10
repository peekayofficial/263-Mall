"use client";

import React, { useState } from "react";
import { ExternalLink, MessageCircle, ShieldCheck, X } from "lucide-react";
import { formatMoney } from "@/lib/plans";
import { useApp } from "./AppProvider";

export function ServiceQuoteModal() {
  const { serviceTarget, closeServiceInquiry, currency } = useApp();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  if (!serviceTarget) return null;

  const { service, business } = serviceTarget;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!customerName.trim() || !customerPhone.trim()) {
      setError("Please enter your name and phone/WhatsApp number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: business.id,
          type: "service_inquiry",
          customerName,
          customerPhone,
          deliveryLocation: location || business.city,
          notes,
          items: [
            {
              id: service.id,
              title: service.title,
              quantity: 1,
              priceUsd: service.startingPriceUsd || 0,
              quoteOnly: true,
            },
          ],
        }),
      });
      const data = (await res.json()) as { error?: string; whatsappUrl?: string };
      if (!res.ok || !data.whatsappUrl) {
        setError(data.error || "Could not send request.");
        return;
      }
      setSentUrl(data.whatsappUrl);
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setError("Network error sending inquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[#e6e0ee] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#3b0a66]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3b0a66]">
              {business.name} · Free Client Inquiry
            </span>
            <h3 className="mt-2 text-lg font-extrabold text-[#1a0b2e]">{service.title}</h3>
            <p className="mt-1 text-xs text-[#5b516a]">
              {service.startingPriceUsd
                ? `Starting from ${formatMoney(service.startingPriceUsd, currency)}`
                : "Custom quote based on specification"}{" "}
              · Turnaround: {service.turnaround}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSentUrl(null);
              closeServiceInquiry();
            }}
            className="rounded-lg border border-[#e6e0ee] p-1.5 text-[#5b516a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sentUrl ? (
          <div className="mt-5 rounded-xl border border-[#15803d]/30 bg-[#15803d]/5 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#15803d]">
              <ShieldCheck className="h-4 w-4" />
              <span>Service Inquiry Sent to {business.name}</span>
            </div>
            <p className="mt-1 text-xs text-[#3f3350]">
              Your request is now logged in {business.name}&apos;s 263 Mall dashboard and ready in
              WhatsApp.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href={sentUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#15803d] px-4 py-2 text-xs font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Open WhatsApp Chat</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSentUrl(null);
                  closeServiceInquiry();
                }}
                className="rounded-lg border border-[#e6e0ee] px-4 py-2 text-xs font-bold text-[#1a0b2e]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <input
              type="text"
              placeholder="Your name or company *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border border-[#e6e0ee] px-3 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
            />
            <input
              type="tel"
              placeholder="Your WhatsApp number (e.g. 078 872 3331) *"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full rounded-lg border border-[#e6e0ee] px-3 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
            />
            <input
              type="text"
              placeholder="City / Suburb (e.g. Avondale, Harare)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-[#e6e0ee] px-3 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
            />
            <textarea
              rows={3}
              placeholder="Tell them what you need (quantities, size, deadline, or project details)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-[#e6e0ee] px-3 py-2.5 text-sm outline-none focus:border-[#3b0a66]"
            />
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-60"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{loading ? "Preparing WhatsApp..." : "Request Service via WhatsApp (Free)"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
