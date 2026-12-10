import { sanitizeBusiness } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { createSeedData } from "@/lib/seed";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MarketplaceClient } from "@/components/MarketplaceClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let db;
  try {
    db = await readDB();
  } catch {
    db = createSeedData();
  }
  const businesses = db.businesses.map(sanitizeBusiness);
  const products = db.products.filter((p) => p.listingStatus === "active");
  const services = db.services.filter((s) => s.active);
  const news = [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <MarketplaceClient
        businesses={businesses}
        products={products}
        services={services}
        news={news}
      />
      <Footer />
    </div>
  );
}
