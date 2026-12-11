import { NextRequest, NextResponse } from "next/server";
import { getVendingStatus, isVendingConfigured } from "@/lib/vending";

export async function GET() {
  return NextResponse.json(getVendingStatus());
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    serviceId?: string;
    accountNumber?: string;
    amountUsd?: number;
  };

  if (!isVendingConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error:
          "Authorized vending provider integration (HOTRECHARGE_EMAIL & HOTRECHARGE_PASSWORD) is required before live ZESA tokens, airtime, or bill payments can be confirmed.",
      },
      { status: 503 }
    );
  }

  // When HOT Recharge credentials are set, real API vending call goes here
  return NextResponse.json(
    {
      ok: false,
      configured: true,
      error: `Vending integration endpoint for ${body.serviceId || "utility"} requires live HOT Recharge product code mapping.`,
    },
    { status: 501 }
  );
}
