import { isPaynowConfigured } from "./paynow";

export interface VendingProviderStatus {
  vendingConfigured: boolean;
  providerName: string;
  services: {
    id: string;
    name: string;
    category: "Electricity" | "Airtime" | "Data" | "TV" | "Water" | "Internet";
    available: boolean;
    note: string;
  }[];
}

export function isVendingConfigured(): boolean {
  return Boolean(
    process.env.HOTRECHARGE_EMAIL?.trim() && process.env.HOTRECHARGE_PASSWORD?.trim()
  );
}

export function getVendingStatus(): VendingProviderStatus {
  const configured = isVendingConfigured();
  const paynowReady = isPaynowConfigured();

  return {
    vendingConfigured: configured,
    providerName: configured ? "HOT Recharge Zimbabwe API" : "Pending Vending Integration",
    services: [
      {
        id: "zesa",
        name: "ZESA / ZETDC Prepaid Electricity",
        category: "Electricity",
        available: configured,
        note: configured
          ? "Live token vending ready"
          : "Requires HOTRECHARGE_EMAIL & HOTRECHARGE_PASSWORD",
      },
      {
        id: "airtime",
        name: "Econet · NetOne · Telecel Airtime",
        category: "Airtime",
        available: configured,
        note: configured ? "Pinless recharge ready" : "Requires authorized airtime vending API",
      },
      {
        id: "data",
        name: "Mobile Data & Wi-Fi Bundles",
        category: "Data",
        available: configured,
        note: configured ? "Live bundles ready" : "Requires authorized bundle provider API",
      },
      {
        id: "tv",
        name: "DStv & GOtv Subscriptions",
        category: "TV",
        available: configured && paynowReady,
        note: "Requires authorized MultiChoice / aggregator integration",
      },
      {
        id: "water",
        name: "Council Water & Municipal Rates",
        category: "Water",
        available: false,
        note: "Requires municipal biller integration",
      },
    ],
  };
}
