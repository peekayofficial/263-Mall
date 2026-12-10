import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookieName, sanitizeBusiness, signBusinessToken } from "@/lib/auth";
import { slugify, updateDB } from "@/lib/db";
import { hashPassword } from "@/lib/seed";
import { Business } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      tagline?: string;
      description?: string;
      category?: string;
      city?: string;
      address?: string;
      phone?: string;
      whatsappNumber?: string;
      email?: string;
      website?: string;
      hours?: string;
      password?: string;
    };

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const whatsappRaw = (body.whatsappNumber || body.phone || "").replace(/\D/g, "");

    if (!name || !email || !password || !whatsappRaw) {
      return NextResponse.json(
        { error: "Business name, email, WhatsApp number, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const created = await updateDB((db) => {
      if (db.businesses.some((b) => b.email.toLowerCase() === email)) {
        return { error: "A business with that email is already registered." as const };
      }

      const baseSlug = slugify(name) || "263mall-business";
      let slug = baseSlug;
      let counter = 2;
      while (db.businesses.some((b) => b.slug === slug)) {
        slug = `${baseSlug}-${counter++}`;
      }

      const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("") || "263";

      const city = (body.city || "Harare").trim();
      const newBiz: Business = {
        id: `biz-${crypto.randomUUID().slice(0, 8)}`,
        slug,
        name,
        tagline: (body.tagline || `${name} on 263 Mall`).trim(),
        description: (
          body.description ||
          `${name} is a Zimbabwean business listed on 263 Mall. Reach out directly via WhatsApp for orders and client inquiries.`
        ).trim(),
        category: (body.category || "Printing & Signage").trim(),
        sellerType: "Registered Business",
        province: city.toLowerCase().includes("bulawayo") ? "Bulawayo" : "Harare",
        city,
        suburb: "CBD",
        address: (body.address || `${city}, Zimbabwe`).trim(),
        phone: (body.phone || `+${whatsappRaw}`).trim(),
        whatsappNumber: whatsappRaw.startsWith("0") ? `263${whatsappRaw.slice(1)}` : whatsappRaw,
        email,
        website: body.website?.trim() || undefined,
        hours: (body.hours || "Mon–Fri: 8:00 AM – 5:00 PM · Sat: 9:00 AM – 1:00 PM").trim(),
        rating: 0,
        reviewCount: 0,
        verified: false,
        featured: false,
        planId: "free_directory",
        paidProductCredits: 0,
        logoInitials: initials,
        accentColor: "#3b0a66",
        bannerGradient: "linear-gradient(135deg, #3b0a66 0%, #5b189a 100%)",
        coverImage: "/images/products-showcase.jpg",
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };

      db.businesses.push(newBiz);
      return { business: newBiz };
    });

    if ("error" in created) {
      return NextResponse.json({ error: created.error }, { status: 409 });
    }

    const token = signBusinessToken(created.business.id);
    const res = NextResponse.json({ business: sanitizeBusiness(created.business) }, { status: 201 });
    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
