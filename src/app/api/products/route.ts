import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";
import { getPlanById } from "@/lib/plans";
import { Product } from "@/lib/types";

export async function GET() {
  const db = await readDB();
  return NextResponse.json({
    products: db.products.filter((p) => p.listingStatus === "active"),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Please sign in as a business to list products." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      description?: string;
      priceUsd?: number;
      unitLabel?: string;
      quoteOnly?: boolean;
      turnaround?: string;
      image?: string;
      images?: string[];
      deliveryFeeUsd?: number;
      stockCount?: number | null;
      deliveryAvailable?: boolean;
      collectionAvailable?: boolean;
    };

    const title = (body.title || "").trim();
    const description = (body.description || "").trim();
    const priceUsd = Number(body.priceUsd || 0);

    if (!title || !description || (!body.quoteOnly && priceUsd <= 0)) {
      return NextResponse.json(
        { error: "Title, description, and a valid USD price (or Quote Only) are required." },
        { status: 400 }
      );
    }

    const result = await updateDB((db) => {
      const biz = db.businesses.find((b) => b.id === session.id);
      if (!biz) return { error: "Business not found." as const };

      const plan = getPlanById(biz.planId);
      const activeCount = db.products.filter(
        (p) => p.businessId === biz.id && p.listingStatus === "active"
      ).length;

      let canPublishNow = false;
      if (plan.productQuota === -1) {
        canPublishNow = true;
      } else if (plan.billingCycle === "monthly" && activeCount < plan.productQuota) {
        canPublishNow = true;
      } else if (biz.paidProductCredits > 0) {
        canPublishNow = true;
        biz.paidProductCredits -= 1;
      }

      const gallery = (body.images || []).map((u) => u.trim()).filter(Boolean);
      const primaryImage = body.image?.trim() || gallery[0] || "/images/products-showcase.jpg";

      const product: Product = {
        id: `prod-${crypto.randomUUID().slice(0, 8)}`,
        businessId: biz.id,
        title,
        category: (body.category || "Printing & Stationery").trim(),
        description,
        priceUsd: Math.max(0, priceUsd),
        unitLabel: (body.unitLabel || "Unit").trim(),
        quoteOnly: Boolean(body.quoteOnly),
        turnaround: (body.turnaround || "2–3 working days").trim(),
        image: primaryImage,
        images: gallery.length > 0 ? gallery : [primaryImage],
        inStock: true,
        stockCount: body.stockCount ?? null,
        deliveryAvailable: body.deliveryAvailable ?? true,
        collectionAvailable: body.collectionAvailable ?? true,
        deliveryFeeUsd: body.deliveryFeeUsd ? Number(body.deliveryFeeUsd) : 0,
        featured: biz.planId === "featured_mall",
        sponsored: biz.planId === "featured_mall",
        views: 0,
        listingStatus: canPublishNow ? "active" : "pending_payment",
        createdAt: new Date().toISOString(),
      };

      db.products.unshift(product);
      return { product, requiresPayment: !canPublishNow };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create product." }, { status: 500 });
  }
}
