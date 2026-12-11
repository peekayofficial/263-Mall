import { NextRequest, NextResponse } from "next/server";
import { updateDB } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const views = await updateDB((db) => {
    const prod = db.products.find((p) => p.id === id);
    if (!prod) return null;
    prod.views = (prod.views || 0) + 1;
    return prod.views;
  });
  return NextResponse.json({ views: views ?? 0 });
}
