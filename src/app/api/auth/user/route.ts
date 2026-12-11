import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getSessionBusiness,
  getSessionCookieName,
  getSessionUser,
  getUserCookieName,
  sanitizeBusiness,
  sanitizeUser,
  signBusinessToken,
  signUserToken,
} from "@/lib/auth";
import { slugify, updateDB } from "@/lib/db";
import { hashPassword } from "@/lib/seed";
import { Business, UserAccount, UserRole } from "@/lib/types";

export async function GET() {
  const [user, business] = await Promise.all([getSessionUser(), getSessionBusiness()]);
  return NextResponse.json({
    user,
    business,
    googleConfigured: Boolean(process.env.GOOGLE_CLIENT_ID?.trim()),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action:
        | "register"
        | "login"
        | "logout"
        | "switch_mode"
        | "toggle_saved"
        | "save_meter"
        | "toggle_reminder";
      role?: UserRole;
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      province?: string;
      city?: string;
      suburb?: string;
      businessName?: string;
      businessCategory?: string;
      businessAddress?: string;
      verificationDocRef?: string;
      mode?: "buyer" | "seller";
      kind?: "product" | "business";
      targetId?: string;
      meterLabel?: string;
      meterProvider?: "ZESA / ZETDC" | "Harare Water" | "DStv" | "GOtv" | "Econet";
      accountNumber?: string;
      reminderTitle?: string;
      reminderCategory?: "Electricity" | "Airtime" | "Internet" | "DStv" | "Water";
      dayOfMonth?: number;
      reminderId?: string;
    };

    if (body.action === "logout") {
      const res = NextResponse.json({ ok: true });
      res.cookies.set(getUserCookieName(), "", { path: "/", maxAge: 0 });
      res.cookies.set(getSessionCookieName(), "", { path: "/", maxAge: 0 });
      return res;
    }

    if (body.action === "login") {
      const email = (body.email || "").trim().toLowerCase();
      const password = body.password || "";
      if (!email || !password) {
        return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
      }

      const found = await updateDB((db) => {
        db.users = db.users || [];
        let user = db.users.find((u) => u.email.toLowerCase() === email);
        const biz = user?.businessId
          ? db.businesses.find((b) => b.id === user?.businessId)
          : db.businesses.find((b) => b.email.toLowerCase() === email);

        if (user && user.passwordHash !== hashPassword(password)) {
          return { error: "Invalid email or password." as const };
        }
        if (!user && biz) {
          if (biz.passwordHash !== hashPassword(password)) {
            return { error: "Invalid email or password." as const };
          }
          user = {
            id: `usr-${crypto.randomUUID().slice(0, 8)}`,
            name: biz.name,
            email: biz.email,
            phone: biz.phone,
            role: "both",
            activeMode: "seller",
            province: biz.province,
            city: biz.city,
            suburb: biz.suburb,
            businessId: biz.id,
            savedProductIds: [],
            savedBusinessIds: [],
            savedMeters: [],
            reminders: [],
            passwordHash: biz.passwordHash,
            createdAt: new Date().toISOString(),
          };
          db.users.push(user);
        }

        if (!user) return { error: "Account not found." as const };
        return { user, biz };
      });

      if ("error" in found) {
        return NextResponse.json({ error: found.error }, { status: 401 });
      }

      const res = NextResponse.json({
        user: sanitizeUser(found.user),
        business: found.biz ? sanitizeBusiness(found.biz) : null,
      });
      res.cookies.set(getUserCookieName(), signUserToken(found.user.id), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 14,
      });
      if (found.biz) {
        res.cookies.set(getSessionCookieName(), signBusinessToken(found.biz.id), {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 14,
        });
      }
      return res;
    }

    if (body.action === "register") {
      const name = (body.name || "").trim();
      const email = (body.email || "").trim().toLowerCase();
      const phone = (body.phone || "").trim();
      const password = body.password || "";
      const role: UserRole = body.role || "buyer";

      if (!name || !email || !phone || password.length < 6) {
        return NextResponse.json(
          { error: "Name, email, mobile number, and password (min 6 chars) are required." },
          { status: 400 }
        );
      }

      const created = await updateDB((db) => {
        db.users = db.users || [];
        if (db.users.some((u) => u.email.toLowerCase() === email)) {
          return { error: "An account with this email already exists." as const };
        }

        const city = (body.city || "Harare").trim();
        const province = (body.province || (city === "Bulawayo" ? "Bulawayo" : "Harare")).trim();
        const suburb = (body.suburb || "Avondale").trim();
        const pwHash = hashPassword(password);

        let biz: Business | undefined;
        if (role === "seller" || role === "both") {
          const bizName = (body.businessName || name).trim();
          const baseSlug = slugify(bizName) || "263mall-shop";
          let slug = baseSlug;
          let n = 2;
          while (db.businesses.some((b) => b.slug === slug)) slug = `${baseSlug}-${n++}`;

          const digits = phone.replace(/\D/g, "");
          biz = {
            id: `biz-${crypto.randomUUID().slice(0, 8)}`,
            slug,
            name: bizName,
            tagline: `${bizName} in ${suburb}, ${city}`,
            description: `${bizName} listed on 263 Mall in ${suburb}, ${city}.`,
            category: body.businessCategory || "Printing & Signage",
            sellerType: "Registered Business",
            province,
            city,
            suburb,
            address: (body.businessAddress || `${suburb}, ${city}`).trim(),
            deliveryAvailable: true,
            pickupAvailable: true,
            phone,
            whatsappNumber: digits.startsWith("0") ? `263${digits.slice(1)}` : digits,
            email,
            hours: "Mon–Fri: 8:00 AM – 5:00 PM · Sat: 9:00 AM – 1:00 PM",
            rating: 0,
            reviewCount: 0,
            verified: false,
            verificationStatus: body.verificationDocRef ? "pending" : "unverified",
            verificationDocRef: body.verificationDocRef?.trim() || undefined,
            featured: false,
            planId: "free_directory",
            paidProductCredits: 0,
            logoInitials:
              bizName
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || "")
                .join("") || "263",
            accentColor: "#3b0a66",
            bannerGradient: "linear-gradient(135deg, #3b0a66 0%, #5b189a 100%)",
            coverImage: "/images/products-showcase.jpg",
            passwordHash: pwHash,
            createdAt: new Date().toISOString(),
          };
          db.businesses.push(biz);
        }

        const user: UserAccount = {
          id: `usr-${crypto.randomUUID().slice(0, 8)}`,
          name,
          email,
          phone,
          role: biz ? "both" : "buyer",
          activeMode: biz ? "seller" : "buyer",
          province,
          city,
          suburb,
          businessId: biz?.id,
          savedProductIds: [],
          savedBusinessIds: [],
          savedMeters: [],
          reminders: [],
          passwordHash: pwHash,
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);

        return { user, biz };
      });

      if ("error" in created) {
        return NextResponse.json({ error: created.error }, { status: 409 });
      }

      const res = NextResponse.json(
        {
          user: sanitizeUser(created.user),
          business: created.biz ? sanitizeBusiness(created.biz) : null,
        },
        { status: 201 }
      );
      res.cookies.set(getUserCookieName(), signUserToken(created.user.id), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 14,
      });
      if (created.biz) {
        res.cookies.set(getSessionCookieName(), signBusinessToken(created.biz.id), {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 14,
        });
      }
      return res;
    }

    // Authenticated user actions below
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    if (body.action === "switch_mode") {
      const targetMode = body.mode === "seller" ? "seller" : "buyer";
      const updated = await updateDB((db) => {
        const usr = (db.users || []).find((u) => u.id === sessionUser.id);
        if (!usr) return { error: "Account not found." as const };

        let biz = usr.businessId
          ? db.businesses.find((b) => b.id === usr.businessId)
          : undefined;

        if (targetMode === "seller" && !biz) {
          const bizName = (body.businessName || `${usr.name} Store`).trim();
          const baseSlug = slugify(bizName) || "263mall-shop";
          let slug = baseSlug;
          let n = 2;
          while (db.businesses.some((b) => b.slug === slug)) slug = `${baseSlug}-${n++}`;
          const digits = usr.phone.replace(/\D/g, "");
          biz = {
            id: `biz-${crypto.randomUUID().slice(0, 8)}`,
            slug,
            name: bizName,
            tagline: `${bizName} in ${usr.suburb}, ${usr.city}`,
            description: `${bizName} listed on 263 Mall.`,
            category: body.businessCategory || "Printing & Signage",
            sellerType: "Registered Business",
            province: usr.province,
            city: usr.city,
            suburb: usr.suburb,
            address: `${usr.suburb}, ${usr.city}`,
            deliveryAvailable: true,
            pickupAvailable: true,
            phone: usr.phone,
            whatsappNumber: digits.startsWith("0") ? `263${digits.slice(1)}` : digits,
            email: usr.email,
            hours: "Mon–Fri: 8:00 AM – 5:00 PM",
            rating: 0,
            reviewCount: 0,
            verified: false,
            verificationStatus: "unverified",
            featured: false,
            planId: "free_directory",
            paidProductCredits: 0,
            logoInitials:
              bizName
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || "")
                .join("") || "263",
            accentColor: "#3b0a66",
            bannerGradient: "linear-gradient(135deg, #3b0a66 0%, #5b189a 100%)",
            coverImage: "/images/products-showcase.jpg",
            passwordHash: usr.passwordHash,
            createdAt: new Date().toISOString(),
          };
          db.businesses.push(biz);
          usr.businessId = biz.id;
          if (usr.role === "buyer") usr.role = "both";
        }

        usr.activeMode = targetMode;
        return { user: usr, biz };
      });

      if ("error" in updated) {
        return NextResponse.json({ error: updated.error }, { status: 404 });
      }

      const res = NextResponse.json({
        user: sanitizeUser(updated.user),
        business: updated.biz ? sanitizeBusiness(updated.biz) : null,
      });
      if (updated.biz) {
        res.cookies.set(getSessionCookieName(), signBusinessToken(updated.biz.id), {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 14,
        });
      }
      return res;
    }

    if (body.action === "toggle_saved" && body.targetId && body.kind) {
      const updated = await updateDB((db) => {
        const usr = (db.users || []).find((u) => u.id === sessionUser.id);
        if (!usr) return null;
        const list = body.kind === "product" ? usr.savedProductIds : usr.savedBusinessIds;
        const idx = list.indexOf(body.targetId!);
        if (idx === -1) list.push(body.targetId!);
        else list.splice(idx, 1);
        return sanitizeUser(usr);
      });
      return NextResponse.json({ user: updated });
    }

    if (body.action === "save_meter" && body.accountNumber && body.meterProvider) {
      const updated = await updateDB((db) => {
        const usr = (db.users || []).find((u) => u.id === sessionUser.id);
        if (!usr) return null;
        usr.savedMeters = usr.savedMeters || [];
        usr.savedMeters.unshift({
          id: `mtr-${crypto.randomUUID().slice(0, 6)}`,
          label: (body.meterLabel || body.meterProvider!).trim(),
          provider: body.meterProvider!,
          accountNumber: body.accountNumber!.trim(),
        });
        return sanitizeUser(usr);
      });
      return NextResponse.json({ user: updated });
    }

    if (body.action === "toggle_reminder") {
      const updated = await updateDB((db) => {
        const usr = (db.users || []).find((u) => u.id === sessionUser.id);
        if (!usr) return null;
        usr.reminders = usr.reminders || [];
        if (body.reminderId) {
          const found = usr.reminders.find((r) => r.id === body.reminderId);
          if (found) found.enabled = !found.enabled;
        } else if (body.reminderTitle && body.reminderCategory) {
          usr.reminders.unshift({
            id: `rem-${crypto.randomUUID().slice(0, 6)}`,
            title: body.reminderTitle.trim(),
            category: body.reminderCategory,
            dayOfMonth: Math.min(28, Math.max(1, Number(body.dayOfMonth || 1))),
            enabled: true,
          });
        }
        return sanitizeUser(usr);
      });
      return NextResponse.json({ user: updated });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Account request failed." }, { status: 500 });
  }
}
