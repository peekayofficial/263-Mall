"use client";

import React, { useState } from "react";
import { Check, Copy, MessageCircle, PhoneCall, Smartphone } from "lucide-react";
import {
  buildWhatsAppUrl,
  ECOCASH_PAY_DISPLAY,
  ECOCASH_PAY_NAME,
  ECOCASH_PAY_NUMBER,
  ECOCASH_USSD_HREF,
} from "@/lib/plans";

export function EcoCashShortcutBox({
  amountUsd,
  planName,
  businessName,
}: {
  amountUsd: number;
  planName: string;
  businessName?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ECOCASH_PAY_NUMBER);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const whatsappPopUrl = buildWhatsAppUrl(
    "263788723331",
    `Hello 263 Mall / Print Circuit, I have paid $${amountUsd.toFixed(
      2
    )} via EcoCash to ${ECOCASH_PAY_NUMBER} for "${planName}"${
      businessName ? ` (${businessName})` : ""
    }. Please confirm my listing.`
  );

  return (
    <div className="rounded-xl border border-[#1d4ed8]/25 bg-[#eff6ff] p-4 text-xs text-[#1e3a8a]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-extrabold text-[#0A2472]">
          <Smartphone className="h-4 w-4 text-[#1d4ed8]" />
          <span>EcoCash Quick Pay Shortcut</span>
        </div>
        <span className="rounded-full bg-[#1d4ed8] px-2.5 py-0.5 text-[11px] font-bold text-white">
          Pay ${amountUsd.toFixed(2)} USD
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#bfdbfe] bg-white px-3.5 py-2.5">
        <div>
          <p className="text-[11px] font-semibold text-[#64748b]">Send EcoCash To ({ECOCASH_PAY_NAME})</p>
          <p className="font-mono text-lg font-black tracking-wide text-[#0A2472]">
            {ECOCASH_PAY_NUMBER}
          </p>
          <p className="text-[11px] text-[#475569]">Display: {ECOCASH_PAY_DISPLAY}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2 text-xs font-bold text-[#0A2472] transition hover:bg-[#e2e8f0]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#15803d]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied!" : "Copy Number"}</span>
          </button>

          <a
            href={ECOCASH_USSD_HREF}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2472] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#061840]"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#f5a623]" />
            <span>Dial *151#</span>
          </a>
        </div>
      </div>

      <ol className="mt-3 space-y-1 text-[11px] leading-relaxed text-[#1e3a8a]">
        <li>
          1. Tap <strong>Dial *151#</strong> on your Econet phone, enter PIN, choose{" "}
          <strong>Send Money → Registered Customer</strong>.
        </li>
        <li>
          2. Enter <strong>{ECOCASH_PAY_NUMBER}</strong>, amount <strong>${amountUsd.toFixed(2)}</strong>, and confirm.
        </li>
        <li>
          3. Enter your EcoCash number &amp; transaction code below — or tap to send POP on WhatsApp.
        </li>
      </ol>

      <a
        href={whatsappPopUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#166534]"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>Send EcoCash POP via WhatsApp ({ECOCASH_PAY_DISPLAY})</span>
      </a>
    </div>
  );
}
