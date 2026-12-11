import crypto from "crypto";
import { cookies } from "next/headers";
import { readDB } from "./db";
import { Business, UserAccount } from "./types";

const SESSION_COOKIE = "mall263_biz_session";
const USER_COOKIE = "mall263_user_session";
const SECRET = process.env.MALL263_SESSION_SECRET || "mall263_local_secret_key_2026";

function signPayload(payloadObj: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyPayload<T>(token: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as T;
  } catch {
    return null;
  }
}

export function signBusinessToken(businessId: string): string {
  return signPayload({ businessId, iat: Date.now() });
}

export function verifyBusinessToken(token: string): string | null {
  const parsed = verifyPayload<{ businessId?: string }>(token);
  return parsed?.businessId || null;
}

export function signUserToken(userId: string): string {
  return signPayload({ userId, iat: Date.now() });
}

export function verifyUserToken(token: string): string | null {
  const parsed = verifyPayload<{ userId?: string }>(token);
  return parsed?.userId || null;
}

export async function getSessionBusiness(): Promise<Omit<Business, "passwordHash"> | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const businessId = verifyBusinessToken(token);
    if (businessId) {
      const db = await readDB();
      const biz = db.businesses.find((b) => b.id === businessId);
      if (biz) return sanitizeBusiness(biz);
    }
  }

  // Also check unified user session linked to a business
  const user = await getSessionUser();
  if (user?.businessId) {
    const db = await readDB();
    const biz = db.businesses.find((b) => b.id === user.businessId);
    if (biz) return sanitizeBusiness(biz);
  }
  return null;
}

export async function getSessionUser(): Promise<Omit<UserAccount, "passwordHash"> | null> {
  const store = await cookies();
  const token = store.get(USER_COOKIE)?.value;
  if (token) {
    const userId = verifyUserToken(token);
    if (userId) {
      const db = await readDB();
      const usr = (db.users || []).find((u) => u.id === userId);
      if (usr) return sanitizeUser(usr);
    }
  }

  // Bridge legacy business cookie into unified account view if present
  const bizToken = store.get(SESSION_COOKIE)?.value;
  if (bizToken) {
    const businessId = verifyBusinessToken(bizToken);
    if (businessId) {
      const db = await readDB();
      const linked = (db.users || []).find((u) => u.businessId === businessId);
      if (linked) return sanitizeUser(linked);
    }
  }
  return null;
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export function getUserCookieName(): string {
  return USER_COOKIE;
}

export function sanitizeBusiness(biz: Business): Omit<Business, "passwordHash"> {
  const { passwordHash, ...safeBiz } = biz;
  void passwordHash;
  return safeBiz;
}

export function sanitizeUser(user: UserAccount): Omit<UserAccount, "passwordHash"> {
  const { passwordHash, ...safeUser } = user;
  void passwordHash;
  return safeUser;
}
