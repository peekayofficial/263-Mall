import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness, sanitizeBusiness } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";

export async function GET() {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const db = await readDB();
  const business = db.businesses.find((b) => b.id === session.id);
  if (!business) {
    return NextResponse.json({ error: "Business not found." }, { status: 404 });
  }

  return NextResponse.json({
    business: sanitizeBusiness(business),
    products: db.products.filter((p) => p.businessId === business.id),
    services: db.services.filter((s) => s.businessId === business.id),
    orders: db.orders
      .filter((o) => o.businessId === business.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    receipts: db.receipts
      .filter((r) => r.businessId === business.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    news: db.news
      .filter((n) => n.businessId === business.id)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = (await req.json()) as {
    tagline?: string;
    description?: string;
    address?: string;
    phone?: string;
    whatsappNumber?: string;
    website?: string;
    hours?: string;
    orderId?: string;
    orderStatus?: "sent_to_whatsapp" | "contacted" | "completed";
  };

  const result = await updateDB((db) => {
    if (body.orderId && body.orderStatus) {
      const ord = db.orders.find((o) => o.id === body.orderId && o.businessId === session.id);
      if (!ord) return { error: "Order not found." as const };
      ord.status = body.orderStatus;
      return { order: ord };
    }

    const biz = db.businesses.find((b) => b.id === session.id);
    if (!biz) return { error: "Business not found." as const };

    if (body.tagline !== undefined) biz.tagline = body.tagline.trim();
    if (body.description !== undefined) biz.description = body.description.trim();
    if (body.address !== undefined) biz.address = body.address.trim();
    if (body.phone !== undefined) biz.phone = body.phone.trim();
    if (body.whatsappNumber !== undefined) {
      const digits = body.whatsappNumber.replace(/\D/g, "");
      biz.whatsappNumber = digits.startsWith("0") ? `263${digits.slice(1)}` : digits;
    }
    if (body.website !== undefined) biz.website = body.website.trim() || undefined;
    if (body.hours !== undefined) biz.hours = body.hours.trim();

    return { business: sanitizeBusiness(biz) };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json(result);
}
