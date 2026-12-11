import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness } from "@/lib/auth";
import { updateDB } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as {
    inStock?: boolean;
    stockCount?: number | null;
    priceUsd?: number;
    deliveryFeeUsd?: number;
    sponsored?: boolean;
    images?: string[];
  };

  const updated = await updateDB((db) => {
    const prod = db.products.find((p) => p.id === id && p.businessId === session.id);
    if (!prod) return null;
    if (body.inStock !== undefined) prod.inStock = body.inStock;
    if (body.stockCount !== undefined) prod.stockCount = body.stockCount;
    if (body.priceUsd !== undefined && body.priceUsd > 0) prod.priceUsd = Number(body.priceUsd);
    if (body.deliveryFeeUsd !== undefined) prod.deliveryFeeUsd = Number(body.deliveryFeeUsd);
    if (body.images !== undefined) prod.images = body.images.filter(Boolean);
    if (body.sponsored !== undefined && session.planId === "featured_mall") {
      prod.sponsored = body.sponsored;
    }
    return prod;
  });

  if (!updated) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await updateDB((db) => {
    const idx = db.products.findIndex((p) => p.id === id && p.businessId === session.id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    return true;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
