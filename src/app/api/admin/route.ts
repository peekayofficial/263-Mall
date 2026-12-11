import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, sanitizeBusiness } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const db = await readDB();
  return NextResponse.json({
    businesses: db.businesses.map(sanitizeBusiness),
    products: db.products,
    orders: db.orders,
    receipts: db.receipts,
    usersCount: (db.users || []).length,
    reviewsCount: (db.reviews || []).length,
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const body = (await req.json()) as {
    businessId?: string;
    verified?: boolean;
    featured?: boolean;
    verificationStatus?: "unverified" | "pending" | "verified";
    productId?: string;
    sponsored?: boolean;
  };

  const result = await updateDB((db) => {
    if (body.businessId) {
      const biz = db.businesses.find((b) => b.id === body.businessId);
      if (!biz) return { error: "Business not found." as const };
      if (body.verified !== undefined) {
        biz.verified = body.verified;
        biz.verificationStatus = body.verified ? "verified" : "unverified";
      }
      if (body.verificationStatus !== undefined) {
        biz.verificationStatus = body.verificationStatus;
        biz.verified = body.verificationStatus === "verified";
      }
      if (body.featured !== undefined) biz.featured = body.featured;
      return { business: sanitizeBusiness(biz) };
    }

    if (body.productId) {
      const prod = db.products.find((p) => p.id === body.productId);
      if (!prod) return { error: "Product not found." as const };
      if (body.sponsored !== undefined) prod.sponsored = body.sponsored;
      return { product: prod };
    }

    return { error: "No target specified." as const };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }
  return NextResponse.json(result);
}
