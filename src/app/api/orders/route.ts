import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDB, updateDB } from "@/lib/db";
import { buildWhatsAppUrl } from "@/lib/plans";
import { OrderLead } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ orders: [] });
  }

  const db = await readDB();
  const phoneDigits = user.phone.replace(/\D/g, "").slice(-7);
  const orders = db.orders
    .filter((o) => {
      if (o.buyerUserId && o.buyerUserId === user.id) return true;
      if (phoneDigits && o.customerPhone.replace(/\D/g, "").endsWith(phoneDigits)) return true;
      return false;
    })
    .map((o) => ({
      ...o,
      businessName: db.businesses.find((b) => b.id === o.businessId)?.name || "263 Mall Seller",
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = (await req.json()) as {
      businessId?: string;
      type?: "product_order" | "service_inquiry";
      customerName?: string;
      customerPhone?: string;
      deliveryLocation?: string;
      fulfillmentMethod?: "delivery" | "pickup";
      notes?: string;
      items?: {
        id: string;
        title: string;
        quantity: number;
        priceUsd: number;
        quoteOnly?: boolean;
      }[];
    };

    const businessId = body.businessId || "";
    const customerName = (body.customerName || user?.name || "").trim();
    const customerPhone = (body.customerPhone || user?.phone || "").trim();
    const deliveryLocation = (body.deliveryLocation || "").trim();
    const items = body.items || [];

    if (!businessId || !customerName || !customerPhone || items.length === 0) {
      return NextResponse.json(
        { error: "Name, phone number, business, and at least one item are required." },
        { status: 400 }
      );
    }

    const totalUsd = items.reduce(
      (sum, item) => sum + (item.quoteOnly ? 0 : item.priceUsd * item.quantity),
      0
    );

    const saved = await updateDB((db) => {
      const biz = db.businesses.find((b) => b.id === businessId);
      if (!biz) return { error: "Business not found." as const };

      const order: OrderLead = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        businessId: biz.id,
        buyerUserId: user?.id,
        type: body.type || "product_order",
        customerName,
        customerPhone,
        deliveryLocation: deliveryLocation || `${biz.city} (To confirm)`,
        fulfillmentMethod: body.fulfillmentMethod || "delivery",
        notes: (body.notes || "").trim(),
        items,
        totalUsd,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      db.orders.unshift(order);

      const lines = [
        `Hello *${biz.name}*, I'm placing a ${
          order.type === "service_inquiry" ? "service request" : "product order"
        } via *263 Mall* (Ref: ${order.id}):`,
        "",
        ...items.map((item, i) =>
          item.quoteOnly
            ? `${i + 1}. ${item.title} x${item.quantity} (Quote Requested)`
            : `${i + 1}. ${item.title} x${item.quantity} — $${(
                item.priceUsd * item.quantity
              ).toFixed(2)}`
        ),
        "",
        totalUsd > 0 ? `*Estimated Total:* $${totalUsd.toFixed(2)} USD` : `*Pricing:* Quote Requested`,
        `*Fulfillment:* ${order.fulfillmentMethod === "pickup" ? "Collection / Pickup" : "Delivery"}`,
        `*Buyer:* ${customerName} (${customerPhone})`,
        `*Location:* ${order.deliveryLocation}`,
        order.notes ? `*Notes:* ${order.notes}` : "",
        "",
        "Sent free via 263 Mall — Shop. Discover. Connect.",
      ].filter(Boolean);

      const message = lines.join("\n");
      const whatsappUrl = buildWhatsAppUrl(biz.whatsappNumber, message);

      return { order, whatsappUrl, message, businessName: biz.name };
    });

    if ("error" in saved) {
      return NextResponse.json({ error: saved.error }, { status: 404 });
    }

    return NextResponse.json(saved, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit WhatsApp order." }, { status: 500 });
  }
}
