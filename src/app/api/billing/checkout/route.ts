import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness, sanitizeBusiness } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import { getPlanById } from "@/lib/plans";
import { ListingPlanId, PaymentMethod, PaymentReceipt } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Sign in as a business to pay listing fees." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      planId?: ListingPlanId;
      method?: PaymentMethod;
      payerAccount?: string;
      transactionRef?: string;
      productId?: string;
    };

    const planId = body.planId || "business_listing";
    const plan = getPlanById(planId);
    if (plan.priceUsd <= 0) {
      return NextResponse.json({ error: "Select a paid listing option." }, { status: 400 });
    }

    const method = body.method || "EcoCash";
    const payerAccount = (body.payerAccount || "").trim();
    if (payerAccount.length < 4) {
      return NextResponse.json(
        { error: "Enter your EcoCash/InnBucks mobile number or payment account reference." },
        { status: 400 }
      );
    }

    const customRef = (body.transactionRef || "").trim();

    const result = await updateDB((db) => {
      const biz = db.businesses.find((b) => b.id === session.id);
      if (!biz) return { error: "Business not found." as const };

      const receipt: PaymentReceipt = {
        id: `rcpt-${crypto.randomUUID().slice(0, 8)}`,
        businessId: biz.id,
        planId: plan.id,
        productId: body.productId,
        amountUsd: plan.priceUsd,
        method,
        payerAccount,
        reference:
          customRef ||
          `263M-${method.slice(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
        status: "paid",
        createdAt: new Date().toISOString(),
      };

      db.receipts.unshift(receipt);

      if (plan.id === "pay_per_item") {
        if (body.productId) {
          const prod = db.products.find((p) => p.id === body.productId && p.businessId === biz.id);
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

      return {
        receipt,
        business: sanitizeBusiness(biz),
        products: db.products.filter((p) => p.businessId === biz.id),
      };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Payment processing failed." }, { status: 500 });
  }
}
