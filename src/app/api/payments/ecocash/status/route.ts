import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness, sanitizeBusiness } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";
import { applyPaidListingPlan, createPaynowClient } from "@/lib/paynow";

export async function GET(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const intentId = req.nextUrl.searchParams.get("intentId") || "";
  if (!intentId) {
    return NextResponse.json({ error: "intentId is required." }, { status: 400 });
  }

  const db = await readDB();
  const intent = (db.paymentIntents || []).find(
    (i) => i.id === intentId && i.businessId === session.id
  );
  if (!intent) {
    return NextResponse.json({ error: "Payment intent not found." }, { status: 404 });
  }

  if (intent.status === "paid" && intent.receiptId) {
    const receipt = db.receipts.find((r) => r.id === intent.receiptId);
    const biz = db.businesses.find((b) => b.id === session.id);
    return NextResponse.json({
      status: "paid",
      intent,
      receipt,
      business: biz ? sanitizeBusiness(biz) : undefined,
      products: db.products.filter((p) => p.businessId === session.id),
    });
  }

  if (intent.mode === "paynow_live" && intent.pollUrl) {
    const paynow = createPaynowClient(req.nextUrl.origin);
    if (paynow) {
      try {
        const pollRes = await paynow.pollTransaction(intent.pollUrl);
        const gatewayStatus = (pollRes?.status ? String(pollRes.status) : "").toLowerCase();

        if (gatewayStatus === "paid" || gatewayStatus === "awaiting delivery") {
          const completed = await updateDB((liveDb) => {
            const target = (liveDb.paymentIntents || []).find((i) => i.id === intent.id);
            if (!target) return { error: "Intent missing." as const };

            if (target.status === "paid" && target.receiptId) {
              const existingReceipt = liveDb.receipts.find((r) => r.id === target.receiptId);
              const existingBiz = liveDb.businesses.find((b) => b.id === session.id);
              return {
                status: "paid" as const,
                intent: target,
                receipt: existingReceipt,
                business: existingBiz ? sanitizeBusiness(existingBiz) : undefined,
                products: liveDb.products.filter((p) => p.businessId === session.id),
              };
            }

            const applied = applyPaidListingPlan(liveDb, {
              businessId: target.businessId,
              planId: target.planId,
              method: "EcoCash",
              payerAccount: target.phone,
              reference: target.reference,
              productId: target.productId,
            });
            if ("error" in applied) return applied;

            target.status = "paid";
            target.receiptId = applied.receipt.id;

            return {
              status: "paid" as const,
              intent: target,
              receipt: applied.receipt,
              business: sanitizeBusiness(liveDb.businesses[applied.businessIndex]),
              products: liveDb.products.filter((p) => p.businessId === session.id),
            };
          });

          return NextResponse.json(completed);
        }

        if (gatewayStatus === "cancelled" || gatewayStatus === "failed") {
          await updateDB((liveDb) => {
            const target = (liveDb.paymentIntents || []).find((i) => i.id === intent.id);
            if (target) target.status = gatewayStatus === "cancelled" ? "cancelled" : "failed";
          });
          return NextResponse.json({ status: gatewayStatus, intent });
        }

        return NextResponse.json({ status: "pending", gatewayStatus, intent });
      } catch (err) {
        return NextResponse.json({
          status: "pending",
          error: err instanceof Error ? err.message : "Polling error",
          intent,
        });
      }
    }
  }

  return NextResponse.json({ status: intent.status, intent });
}

export async function POST(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { intentId?: string; transactionRef?: string };
  if (!body.intentId) {
    return NextResponse.json({ error: "intentId is required." }, { status: 400 });
  }

  const completed = await updateDB((db) => {
    const target = (db.paymentIntents || []).find(
      (i) => i.id === body.intentId && i.businessId === session.id
    );
    if (!target) return { error: "Payment intent not found." as const };
    if (target.mode !== "sandbox_demo") {
      return { error: "Live Paynow transactions must be confirmed on your EcoCash phone." as const };
    }

    if (target.status === "paid" && target.receiptId) {
      const existingReceipt = db.receipts.find((r) => r.id === target.receiptId);
      const existingBiz = db.businesses.find((b) => b.id === session.id);
      return {
        status: "paid" as const,
        intent: target,
        receipt: existingReceipt,
        business: existingBiz ? sanitizeBusiness(existingBiz) : undefined,
        products: db.products.filter((p) => p.businessId === session.id),
      };
    }

    const applied = applyPaidListingPlan(db, {
      businessId: target.businessId,
      planId: target.planId,
      method: "EcoCash",
      payerAccount: target.phone,
      reference: (body.transactionRef || "").trim() || target.reference,
      productId: target.productId,
    });
    if ("error" in applied) return applied;

    target.status = "paid";
    target.receiptId = applied.receipt.id;

    return {
      status: "paid" as const,
      intent: target,
      receipt: applied.receipt,
      business: sanitizeBusiness(db.businesses[applied.businessIndex]),
      products: db.products.filter((p) => p.businessId === session.id),
    };
  });

  if ("error" in completed) {
    return NextResponse.json({ error: completed.error }, { status: 400 });
  }

  return NextResponse.json(completed);
}
