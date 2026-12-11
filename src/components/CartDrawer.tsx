"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Minus, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { formatMoney } from "@/lib/plans";
import { CartItem, useApp } from "./AppProvider";

interface SubmittedResult {
  businessId: string;
  businessName: string;
  whatsappUrl: string;
  message: string;
  orderId: string;
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart, clearBusinessCart, currency } =
    useApp();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [fulfillmentMethod, setFulfillmentMethod] = useState<"delivery" | "pickup">("delivery");
  const [notes, setNotes] = useState("");
  const [submittingBiz, setSubmittingBiz] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedResult | null>(null);
  const [copied, setCopied] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { business: CartItem["business"]; items: CartItem[]; subtotalUsd: number }
    >();
    for (const item of cart) {
      const existing = map.get(item.business.id);
      const addUsd = item.product.quoteOnly ? 0 : item.product.priceUsd * item.quantity;
      if (existing) {
        existing.items.push(item);
        existing.subtotalUsd += addUsd;
      } else {
        map.set(item.business.id, {
          business: item.business,
          items: [item],
          subtotalUsd: addUsd,
        });
      }
    }
    return Array.from(map.values());
  }, [cart]);

  if (!cartOpen) return null;

  const handleWhatsAppCheckout = async (group: {
    business: CartItem["business"];
    items: CartItem[];
  }) => {
    setError("");
    if (!customerName.trim() || !customerPhone.trim()) {
      setError("Enter your name and WhatsApp/phone number so the business can reply.");
      return;
    }

    setSubmittingBiz(group.business.id);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: group.business.id,
          type: "product_order",
          customerName,
          customerPhone,
          deliveryLocation: deliveryLocation || "Harare (To confirm)",
          fulfillmentMethod,
          notes,
          items: group.items.map((i) => ({
            id: i.product.id,
            title: i.product.title,
            quantity: i.quantity,
            priceUsd: i.product.priceUsd,
            quoteOnly: i.product.quoteOnly,
          })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        whatsappUrl?: string;
        message?: string;
        order?: { id: string };
        businessName?: string;
      };

      if (!res.ok || !data.whatsappUrl || !data.message || !data.order) {
        setError(data.error || "Could not prepare WhatsApp order.");
        return;
      }

      clearBusinessCart(group.business.id);
      setSubmitted({
        businessId: group.business.id,
        businessName: data.businessName || group.business.name,
        whatsappUrl: data.whatsappUrl,
        message: data.message,
        orderId: data.order.id,
      });

      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setError("Network error preparing your order.");
    } finally {
      setSubmittingBiz(null);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e6e0ee] px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#1a0b2e]">Your Order Basket</h2>
            <p className="text-xs font-semibold text-[#15803d]">
              $0.00 buyer fee · Direct WhatsApp checkout
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCartOpen(false);
              setSubmitted(null);
            }}
            className="rounded-lg border border-[#e6e0ee] p-2 text-[#5b516a] hover:text-[#1a0b2e]"
            aria-label="Close basket"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {submitted && (
            <div className="mb-5 rounded-xl border border-[#15803d]/30 bg-[#15803d]/5 p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#15803d]">
                <ShieldCheck className="h-4 w-4" />
                <span>Order {submitted.orderId} Logged & Ready!</span>
              </div>
              <p className="mt-1 text-xs text-[#3f3350]">
                Your order was recorded for <strong>{submitted.businessName}</strong>. Click below if
                WhatsApp didn&apos;t open automatically.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={submitted.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-2 text-xs font-bold text-white hover:bg-[#166534]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Open WhatsApp</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(submitted.message)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e0ee] bg-white px-3 py-2 text-xs font-bold text-[#1a0b2e]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#15803d]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied" : "Copy Text"}</span>
                </button>
              </div>
            </div>
          )}

          {grouped.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold text-[#1a0b2e]">Your basket is empty</p>
              <p className="mt-1 text-xs text-[#5b516a]">
                Add any product from Print Circuit or other 263 Mall merchants to order free via
                WhatsApp.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-3 rounded-xl border border-[#e6e0ee] bg-[#faf9fc] p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#3b0a66]">
                  1. Your Delivery / Contact Details
                </p>
                <input
                  type="text"
                  placeholder="Your full name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-[#e6e0ee] bg-white px-3 py-2 text-sm outline-none focus:border-[#3b0a66]"
                />
                <input
                  type="tel"
                  placeholder="Your WhatsApp / mobile (e.g. 077 123 4567) *"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#e6e0ee] bg-white px-3 py-2 text-sm outline-none focus:border-[#3b0a66]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod("delivery")}
                    className={`rounded-lg border py-2 text-xs font-bold ${
                      fulfillmentMethod === "delivery"
                        ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                        : "border-[#e6e0ee] bg-white text-[#5b516a]"
                    }`}
                  >
                    Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod("pickup")}
                    className={`rounded-lg border py-2 text-xs font-bold ${
                      fulfillmentMethod === "pickup"
                        ? "border-[#3b0a66] bg-[#3b0a66] text-white"
                        : "border-[#e6e0ee] bg-white text-[#5b516a]"
                    }`}
                  >
                    Collection / Pickup
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Delivery area or Collection (e.g. Avondale, Harare)"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  className="w-full rounded-lg border border-[#e6e0ee] bg-white px-3 py-2 text-sm outline-none focus:border-[#3b0a66]"
                />
                <textarea
                  rows={2}
                  placeholder="Optional notes (sizes, colours, artwork, preferred time)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#e6e0ee] bg-white px-3 py-2 text-sm outline-none focus:border-[#3b0a66]"
                />
                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
              </div>

              {grouped.map((group) => (
                <div
                  key={group.business.id}
                  className="rounded-xl border border-[#e6e0ee] bg-white p-4"
                >
                  <div className="flex items-center justify-between border-b border-[#e6e0ee] pb-2.5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-[#5b516a]">
                        Seller
                      </p>
                      <p className="text-sm font-extrabold text-[#1a0b2e]">{group.business.name}</p>
                    </div>
                    <span className="rounded-full bg-[#3b0a66]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3b0a66]">
                      {group.business.phone}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {group.items.map(({ product, quantity }) => (
                      <div key={product.id} className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#1a0b2e]">
                            {product.title}
                          </p>
                          <p className="text-xs text-[#5b516a]">
                            {product.quoteOnly
                              ? "Custom Quote Requested"
                              : `${formatMoney(product.priceUsd, currency)} / ${product.unitLabel}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, -1)}
                            className="rounded border border-[#e6e0ee] p-1 text-[#5b516a] hover:bg-[#faf9fc]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, 1)}
                            className="rounded border border-[#e6e0ee] p-1 text-[#5b516a] hover:bg-[#faf9fc]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="ml-1 rounded p-1 text-red-500 hover:bg-red-50"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#e6e0ee] pt-3">
                    <span className="text-xs font-semibold text-[#5b516a]">Estimated Total</span>
                    <span className="font-mono text-sm font-bold text-[#1a0b2e]">
                      {group.subtotalUsd > 0 ? formatMoney(group.subtotalUsd, currency) : "Quote"}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={submittingBiz === group.business.id}
                    onClick={() => handleWhatsAppCheckout(group)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-60"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {submittingBiz === group.business.id
                        ? "Preparing WhatsApp Order..."
                        : `Order Free via WhatsApp (${group.business.name})`}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
