import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness, sanitizeBusiness } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import { applyPaidListingPlan } from "@/lib/paynow";
import { getPlanById } from "@/lib/plans";
import { ListingPlanId, PaymentMethod } from "@/lib/types";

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

    const reference =
      (body.transactionRef || "").trim() ||
      `263M-${method.slice(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const result = await updateDB((db) => {
      const applied = applyPaidListingPlan(db, {
        businessId: session.id,
        planId: plan.id,
        method,
        payerAccount,
        reference,
        productId: body.productId,
      });

      if ("error" in applied) return applied;

      return {
        receipt: applied.receipt,
        business: sanitizeBusiness(db.businesses[applied.businessIndex]),
        products: db.products.filter((p) => p.businessId === session.id),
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
