import { NextRequest, NextResponse } from "next/server";
import { updateDB } from "@/lib/db";
import { applyPaidListingPlan, createPaynowClient } from "@/lib/paynow";

export async function POST(req: NextRequest) {
  try {
    const paynow = createPaynowClient(req.nextUrl.origin);
    if (!paynow) {
      return NextResponse.json({ ok: false, error: "Paynow not configured" }, { status: 400 });
    }

    const rawBody = await req.text();
    const statusUpdate = paynow.parseStatusUpdate(rawBody);
    const reference = String(statusUpdate.reference || "");
    const status = String(statusUpdate.status || "").toLowerCase();
    const paynowRef = String(statusUpdate.paynowReference || reference);

    if (status === "paid" || status === "awaiting delivery") {
      await updateDB((db) => {
        const intent = (db.paymentIntents || []).find((i) => i.reference === reference);
        if (!intent || intent.status === "paid") return;

        const applied = applyPaidListingPlan(db, {
          businessId: intent.businessId,
          planId: intent.planId,
          method: "EcoCash",
          payerAccount: intent.phone,
          reference: paynowRef || intent.reference,
          productId: intent.productId,
        });

        if (!("error" in applied)) {
          intent.status = "paid";
          intent.receiptId = applied.receipt.id;
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid Paynow webhook" },
      { status: 400 }
    );
  }
}
