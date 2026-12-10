import { NextRequest, NextResponse } from "next/server";
import { getSessionCookieName, sanitizeBusiness, signBusinessToken } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { hashPassword } from "@/lib/seed";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const db = await readDB();
    const business = db.businesses.find((b) => b.email.toLowerCase() === email);
    if (!business || business.passwordHash !== hashPassword(password)) {
      return NextResponse.json({ error: "Invalid business email or password." }, { status: 401 });
    }

    const token = signBusinessToken(business.id);
    const res = NextResponse.json({ business: sanitizeBusiness(business) });
    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to sign in." }, { status: 500 });
  }
}
