import { NextResponse } from "next/server";
import { getSessionBusiness, getSessionCookieName } from "@/lib/auth";

export async function GET() {
  const business = await getSessionBusiness();
  return NextResponse.json({ business });
}

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getSessionCookieName(), "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
