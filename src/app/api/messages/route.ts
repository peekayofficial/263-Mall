import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness, getSessionUser } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";

export async function GET(req: NextRequest) {
  const businessId = req.nextUrl.searchParams.get("businessId");
  const [user, biz] = await Promise.all([getSessionUser(), getSessionBusiness()]);
  if (!user && !biz) {
    return NextResponse.json({ messages: [] });
  }

  const db = await readDB();
  const messages = (db.messages || [])
    .filter((m) => {
      if (biz && m.businessId === biz.id) return true;
      if (user && m.userId === user.id && (!businessId || m.businessId === businessId)) return true;
      return false;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  const [user, biz] = await Promise.all([getSessionUser(), getSessionBusiness()]);
  try {
    const body = (await req.json()) as {
      businessId?: string;
      senderName?: string;
      senderContact?: string;
      subject?: string;
      body?: string;
      senderRole?: "buyer" | "seller";
    };

    const text = (body.body || "").trim();
    const businessId = body.businessId || biz?.id || "";
    if (!businessId || !text) {
      return NextResponse.json({ error: "Business and message are required." }, { status: 400 });
    }

    const msg = await updateDB((db) => {
      db.messages = db.messages || [];
      const created = {
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        businessId,
        userId: user?.id,
        senderName: (body.senderName || user?.name || biz?.name || "263 Mall Visitor").trim(),
        senderContact: (body.senderContact || user?.phone || user?.email || "In-app").trim(),
        senderRole: body.senderRole || (biz && biz.id === businessId ? "seller" : "buyer"),
        subject: (body.subject || "Store Inquiry").trim(),
        body: text,
        createdAt: new Date().toISOString(),
      };
      db.messages.unshift(created);
      return created;
    });

    return NextResponse.json({ message: msg }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not send message." }, { status: 500 });
  }
}
