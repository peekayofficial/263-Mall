import crypto from "crypto";
import { cookies } from "next/headers";
import { readDB } from "./db";
import { Business } from "./types";

const SESSION_COOKIE = "zimmall_biz_session";
const SECRET = process.env.ZIMMALL_SESSION_SECRET || "zimmall_local_secret_key_2026";

export function signBusinessToken(businessId: string): string {
  const payload = Buffer.from(JSON.stringify({ businessId, iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyBusinessToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as { businessId?: string };
    return parsed.businessId || null;
  } catch {
    return null;
  }
}

export async function getSessionBusiness(): Promise<Omit<Business, "passwordHash"> | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const businessId = verifyBusinessToken(token);
  if (!businessId) return null;
  const db = await readDB();
  const biz = db.businesses.find((b) => b.id === businessId);
  if (!biz) return null;
  const { passwordHash, ...safeBiz } = biz;
  void passwordHash;
  return safeBiz;
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export function sanitizeBusiness(biz: Business): Omit<Business, "passwordHash"> {
  const { passwordHash, ...safeBiz } = biz;
  void passwordHash;
  return safeBiz;
}
