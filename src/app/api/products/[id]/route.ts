import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness } from "@/lib/auth";
import { updateDB } from "@/lib/db";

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
