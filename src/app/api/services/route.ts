import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionBusiness } from "@/lib/auth";
import { updateDB } from "@/lib/db";
import { Service } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getSessionBusiness();
  if (!session) {
    return NextResponse.json({ error: "Sign in as a business to add a service." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      description?: string;
      startingPriceUsd?: number | null;
      turnaround?: string;
      highlights?: string[];
    };

    const title = (body.title || "").trim();
    const description = (body.description || "").trim();
    if (!title || !description) {
      return NextResponse.json({ error: "Service title and description are required." }, { status: 400 });
    }

    const service: Service = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      businessId: session.id,
      title,
      category: (body.category || "Printing & Signage").trim(),
      description,
      startingPriceUsd:
        body.startingPriceUsd && Number(body.startingPriceUsd) > 0
          ? Number(body.startingPriceUsd)
          : null,
      turnaround: (body.turnaround || "2–5 working days").trim(),
      highlights: (body.highlights || ["Direct WhatsApp quote", "Zimbabwe-wide support"]).filter(Boolean),
      active: true,
      createdAt: new Date().toISOString(),
    };

    await updateDB((db) => {
      db.services.unshift(service);
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not add service." }, { status: 500 });
  }
}
