import crypto from "crypto";
import { Paynow } from "paynow";
import { getPlanById } from "./plans";
import { ListingPlanId, PaymentMethod, PaymentReceipt, ZimMallDB } from "./types";

export function isPaynowConfigured(): boolean {
  return Boolean(
    process.env.PAYNOW_INTEGRATION_ID?.trim() && process.env.PAYNOW_INTEGRATION_KEY?.trim()
  );
}

export function createPaynowClient(baseUrl?: string): Paynow | null {
  const id = process.env.PAYNOW_INTEGRATION_ID?.trim();
  const key = process.env.PAYNOW_INTEGRATION_KEY?.trim();
  if (!id || !key) return null;

  const origin =
    baseUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  return new Paynow(
    id,
    key,
    `${origin}/api/payments/ecocash/webhook`,
    `${origin}/business/dashboard`
  );
}

export function normalizeZimEcoCashPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("263") && digits.length >= 12) {
    return `0${digits.slice(3)}`;
  }
  if (!digits.startsWith("0") && digits.length === 9) {
    return `0${digits}`;
  }
  return digits;
}

export function isValidEcoCashPhone(raw: string): boolean {
  const local = normalizeZimEcoCashPhone(raw);
  return /^07[78]\d{7}$/.test(local);
}

export function applyPaidListingPlan(
  db: ZimMallDB,
  params: {
    businessId: string;
    planId: ListingPlanId;
    method: PaymentMethod;
    payerAccount: string;
    reference: string;
    productId?: string;
  }
): { receipt: PaymentReceipt; businessIndex: number } | { error: string } {
  const businessIndex = db.businesses.findIndex((b) => b.id === params.businessId);
  if (businessIndex === -1) return { error: "Business not found." };

  const biz = db.businesses[businessIndex];
  const plan = getPlanById(params.planId);

  const receipt: PaymentReceipt = {
    id: `rcpt-${crypto.randomUUID().slice(0, 8)}`,
    businessId: biz.id,
    planId: plan.id,
    productId: params.productId,
    amountUsd: plan.priceUsd,
    method: params.method,
    payerAccount: params.payerAccount,
    reference: params.reference,
    status: "paid",
    createdAt: new Date().toISOString(),
  };

  db.receipts.unshift(receipt);

  if (plan.id === "pay_per_item") {
    if (params.productId) {
      const prod = db.products.find((p) => p.id === params.productId && p.businessId === biz.id);
      if (prod) {
        prod.listingStatus = "active";
        prod.paidReceiptId = receipt.id;
      } else {
        biz.paidProductCredits += 1;
      }
    } else {
      biz.paidProductCredits += 1;
    }
  } else if (plan.id === "business_listing") {
    biz.verified = true;
    if (biz.planId === "free_directory") {
      biz.planId = "business_listing";
    }
    biz.paidProductCredits += 1;
    const pending = db.products.find(
      (p) => p.businessId === biz.id && p.listingStatus === "pending_payment"
    );
    if (pending) {
      pending.listingStatus = "active";
      pending.paidReceiptId = receipt.id;
      biz.paidProductCredits = Math.max(0, biz.paidProductCredits - 1);
    }
  } else {
    biz.planId = plan.id;
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);
    biz.planExpiresAt = expiry.toISOString();
    biz.verified = plan.id === "growth" || plan.id === "featured_mall" || biz.verified;
    biz.featured = plan.id === "featured_mall" || biz.featured;
    if (plan.productQuota > 0) {
      biz.paidProductCredits = Math.max(biz.paidProductCredits, plan.productQuota);
    }

    let activeCount = db.products.filter(
      (p) => p.businessId === biz.id && p.listingStatus === "active"
    ).length;

    for (const p of db.products) {
      if (p.businessId === biz.id && p.listingStatus === "pending_payment") {
        if (plan.productQuota === -1 || activeCount < plan.productQuota) {
          p.listingStatus = "active";
          p.paidReceiptId = receipt.id;
          p.featured = plan.id === "featured_mall";
          activeCount += 1;
        }
      }
    }
  }

  return { receipt, businessIndex };
}
