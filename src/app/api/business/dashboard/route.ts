import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness, sanitizeBusiness } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";
import { OrderStatus } from "@/lib/types";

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

  const products = db.products.filter((p) => p.businessId === business.id);
  const orders = db.orders
    .filter((o) => o.businessId === business.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const realSalesUsd = orders.reduce((sum, o) => sum + (o.totalUsd || 0), 0);
  const totalProductViews = products.reduce((sum, p) => sum + (p.views || 0), 0);

  return NextResponse.json({
    business: sanitizeBusiness(business),
    products,
    services: db.services.filter((s) => s.businessId === business.id),
    orders,
    receipts: db.receipts
      .filter((r) => r.businessId === business.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    news: db.news
      .filter((n) => n.businessId === business.id)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    messages: (db.messages || [])
      .filter((m) => m.businessId === business.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    reviews: (db.reviews || [])
      .filter((r) => r.businessId === business.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    analytics: {
      realSalesUsd,
      totalProductViews,
      activeProducts: products.filter((p) => p.listingStatus === "active").length,
      totalOrders: orders.length,
    },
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
    suburb?: string;
    city?: string;
    phone?: string;
    whatsappNumber?: string;
    website?: string;
    hours?: string;
    deliveryAvailable?: boolean;
    pickupAvailable?: boolean;
    deliveryFeeUsd?: number;
    verificationDocRef?: string;
    orderId?: string;
    orderStatus?: OrderStatus;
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
    if (body.suburb !== undefined) biz.suburb = body.suburb.trim();
    if (body.city !== undefined) biz.city = body.city.trim();
    if (body.phone !== undefined) biz.phone = body.phone.trim();
    if (body.whatsappNumber !== undefined) {
      const digits = body.whatsappNumber.replace(/\D/g, "");
      biz.whatsappNumber = digits.startsWith("0") ? `263${digits.slice(1)}` : digits;
    }
    if (body.website !== undefined) biz.website = body.website.trim() || undefined;
    if (body.hours !== undefined) biz.hours = body.hours.trim();
    if (body.deliveryAvailable !== undefined) biz.deliveryAvailable = body.deliveryAvailable;
    if (body.pickupAvailable !== undefined) biz.pickupAvailable = body.pickupAvailable;
    if (body.deliveryFeeUsd !== undefined) biz.deliveryFeeUsd = Number(body.deliveryFeeUsd);
    if (body.verificationDocRef !== undefined && body.verificationDocRef.trim()) {
      biz.verificationDocRef = body.verificationDocRef.trim();
      if (!biz.verified) biz.verificationStatus = "pending";
    }

    return { business: sanitizeBusiness(biz) };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json(result);
}
