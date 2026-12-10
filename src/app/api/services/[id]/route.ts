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
    const idx = db.services.findIndex((s) => s.id === id && s.businessId === session.id);
    if (idx === -1) return false;
    db.services.splice(idx, 1);
    return true;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
