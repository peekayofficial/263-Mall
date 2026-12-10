import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDB();
    return NextResponse.json({
      ok: true,
      vercel: Boolean(process.env.VERCEL),
      businesses: db.businesses.length,
      products: db.products.length,
      services: db.services.length,
      news: db.news.length,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Unknown server error",
      },
      { status: 500 }
    );
  }
}
