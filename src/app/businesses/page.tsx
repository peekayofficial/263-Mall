import { sanitizeBusiness } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { createSeedData } from "@/lib/seed";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MarketplaceClient } from "@/components/MarketplaceClient";

export const dynamic = "force-dynamic";

export default async function BusinessesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  let db;
  try {
    db = await readDB();
  } catch {
    db = createSeedData();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <MarketplaceClient
        businesses={db.businesses.map(sanitizeBusiness)}
        products={db.products.filter((p) => p.listingStatus === "active")}
        services={db.services.filter((s) => s.active)}
        news={[]}
        initialCity={city || "All cities"}
        directoryOnly
      />
      <Footer />
    </div>
  );
}
