import { NextResponse } from "next/server";
import { sanitizeBusiness } from "@/lib/auth";
import { readDB } from "@/lib/db";

export async function GET() {
  const db = await readDB();
  return NextResponse.json({
    businesses: db.businesses.map(sanitizeBusiness),
    products: db.products.filter((p) => p.listingStatus === "active"),
    services: db.services.filter((s) => s.active),
    news: [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  });
}
