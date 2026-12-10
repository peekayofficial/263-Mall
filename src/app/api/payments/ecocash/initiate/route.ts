import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import {
  createPaynowClient,
  isPaynowConfigured,
  isValidEcoCashPhone,
  normalizeZimEcoCashPhone,
} from "@/lib/paynow";
import { ECOCASH_PAY_NAME, ECOCASH_PAY_NUMBER, getPlanById } from "@/lib/plans";
import { ListingPlanId, PaymentIntent } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    paynowConfigured: isPaynowConfigured(),
    ecocashNumber: ECOCASH_PAY_NUMBER,
    recipientName: ECOCASH_PAY_NAME,
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in or register your business before initiating EcoCash payment." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      planId?: ListingPlanId;
      phone?: string;
      productId?: string;
    };

    const planId = body.planId || "business_listing";
    const plan = getPlanById(planId);
    if (plan.priceUsd <= 0) {
      return NextResponse.json({ error: "Select a paid listing plan." }, { status: 400 });
    }

    const rawPhone = body.phone || "";
    if (!isValidEcoCashPhone(rawPhone)) {
      return NextResponse.json(
        { error: "Enter a valid Zimbabwe EcoCash number (077xxxxxxx or 078xxxxxxx)." },
        { status: 400 }
      );
    }

    const phone = normalizeZimEcoCashPhone(rawPhone);
    const reference = `263M-EC-${Date.now().toString().slice(-6)}`;
    const origin = req.nextUrl.origin;
    const paynow = createPaynowClient(origin);

    if (paynow) {
      const payment = paynow.createPayment(reference, session.email);
      payment.add(`263 Mall: ${plan.name}`, plan.priceUsd);

      const response = await paynow.sendMobile(payment, phone, "ecocash");
      if (!response || !response.success) {
        return NextResponse.json(
          {
            error:
              (response?.error ? String(response.error) : "") ||
              "Paynow EcoCash gateway rejected the request. Check your phone number and try again.",
          },
          { status: 400 }
        );
      }

      const intent: PaymentIntent = {
        id: `intent-${crypto.randomUUID().slice(0, 8)}`,
        businessId: session.id,
        planId: plan.id,
        productId: body.productId,
        amountUsd: plan.priceUsd,
        phone,
        reference,
        pollUrl: String(response.pollUrl || ""),
        instructions:
          (response.instructions ? String(response.instructions) : "") ||
          `Check ${phone} for the EcoCash PIN prompt to confirm $${plan.priceUsd.toFixed(2)}.`,
        mode: "paynow_live",
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      await updateDB((db) => {
        db.paymentIntents = db.paymentIntents || [];
        db.paymentIntents.unshift(intent);
      });

      return NextResponse.json({ intent, paynowConfigured: true }, { status: 201 });
    }

    // Sandbox / Fallback mode when PAYNOW_INTEGRATION_ID & KEY are not set yet
    const sandboxIntent: PaymentIntent = {
      id: `intent-${crypto.randomUUID().slice(0, 8)}`,
      businessId: session.id,
      planId: plan.id,
      productId: body.productId,
      amountUsd: plan.priceUsd,
      phone,
      reference,
      instructions: `Demo USSD push ready for ${phone}. Add PAYNOW_INTEGRATION_ID & PAYNOW_INTEGRATION_KEY in environment variables for live Econet PIN prompts, or pay ${ECOCASH_PAY_NUMBER} directly via *151#.`,
      mode: "sandbox_demo",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await updateDB((db) => {
      db.paymentIntents = db.paymentIntents || [];
      db.paymentIntents.unshift(sandboxIntent);
    });

    return NextResponse.json({ intent: sandboxIntent, paynowConfigured: false }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not initiate EcoCash payment." },
      { status: 500 }
    );
  }
}
