import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness } from "@/lib/auth";
import { readDB, slugify, updateDB } from "@/lib/db";
import { NewsArticle } from "@/lib/types";

export async function GET() {
  const db = await readDB();
  return NextResponse.json({
    news: [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json(
      { error: "Sign in as a business to publish a ZimBusiness update." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: NewsArticle["category"];
      summary?: string;
      bodyText?: string;
    };

    const title = (body.title || "").trim();
    const summary = (body.summary || "").trim();
    const bodyText = (body.bodyText || "").trim();

    if (!title || !summary || !bodyText) {
      return NextResponse.json(
        { error: "Headline, summary, and article body are required." },
        { status: 400 }
      );
    }

    const article = await updateDB((db) => {
      const baseSlug = slugify(title) || "zimbusiness-update";
      const created: NewsArticle = {
        id: `news-${crypto.randomUUID().slice(0, 8)}`,
        slug: `${baseSlug}-${Date.now().toString().slice(-4)}`,
        title,
        category: body.category || "SME Spotlight",
        summary,
        content: bodyText
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean),
        author: `${session.name} · 263 Mall Partner`,
        businessId: session.id,
        image: "/images/news-zimbusiness.jpg",
        publishedAt: new Date().toISOString(),
        readMinutes: Math.max(1, Math.ceil(bodyText.split(/\s+/).length / 180)),
        featured: false,
      };
      db.news.unshift(created);
      return created;
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not publish article." }, { status: 500 });
  }
}
