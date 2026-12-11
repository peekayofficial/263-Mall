import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";

export async function GET(req: NextRequest) {
  const businessId = req.nextUrl.searchParams.get("businessId");
  const db = await readDB();
  const reviews = (db.reviews || [])
    .filter((r) => (!businessId ? true : r.businessId === businessId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to submit a review." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      businessId?: string;
      productId?: string;
      rating?: number;
      comment?: string;
    };
    const rating = Math.min(5, Math.max(1, Number(body.rating || 0)));
    const comment = (body.comment || "").trim();
    if (!body.businessId || !rating || !comment) {
      return NextResponse.json({ error: "Rating and review comment are required." }, { status: 400 });
    }

    const result = await updateDB((db) => {
      const biz = db.businesses.find((b) => b.id === body.businessId);
      if (!biz) return { error: "Business not found." as const };

      db.reviews = db.reviews || [];
      const review = {
        id: `rev-${crypto.randomUUID().slice(0, 8)}`,
        businessId: biz.id,
        productId: body.productId,
        userId: user.id,
        authorName: user.name,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      db.reviews.unshift(review);

      const bizReviews = db.reviews.filter((r) => r.businessId === biz.id);
      biz.reviewCount = bizReviews.length;
      biz.rating =
        Math.round(
          (bizReviews.reduce((sum, r) => sum + r.rating, 0) / bizReviews.length) * 10
        ) / 10;

      return { review, rating: biz.rating, reviewCount: biz.reviewCount };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit review." }, { status: 500 });
  }
}
