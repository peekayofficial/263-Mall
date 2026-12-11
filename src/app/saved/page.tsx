import { sanitizeBusiness } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { createSeedData } from "@/lib/seed";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SavedPageClient } from "@/components/SavedPageClient";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  let db;
  try {
    db = await readDB();
  } catch {
    db = createSeedData();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <SavedPageClient
        businesses={db.businesses.map(sanitizeBusiness)}
        products={db.products.filter((p) => p.listingStatus === "active")}
      />
      <Footer />
    </div>
  );
}
