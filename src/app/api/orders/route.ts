import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { updateDB } from "@/lib/db";
import { buildWhatsAppUrl } from "@/lib/plans";
import { OrderLead } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      businessId?: string;
      type?: "product_order" | "service_inquiry";
      customerName?: string;
      customerPhone?: string;
      deliveryLocation?: string;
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
    const customerName = (body.customerName || "").trim();
    const customerPhone = (body.customerPhone || "").trim();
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
        type: body.type || "product_order",
        customerName,
        customerPhone,
        deliveryLocation: deliveryLocation || "Harare (To confirm)",
        notes: (body.notes || "").trim(),
        items,
        totalUsd,
        status: "sent_to_whatsapp",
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
        `*Buyer:* ${customerName} (${customerPhone})`,
        `*Location / Delivery:* ${order.deliveryLocation}`,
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
