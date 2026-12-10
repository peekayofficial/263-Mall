import { notFound } from "next/navigation";
import { sanitizeBusiness } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BusinessProfileClient } from "@/components/BusinessProfileClient";

export const dynamic = "force-dynamic";

export default async function BusinessStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDB();
  const biz = db.businesses.find((b) => b.slug === slug);
  if (!biz) notFound();

  const products = db.products.filter(
    (p) => p.businessId === biz.id && p.listingStatus === "active"
  );
  const services = db.services.filter((s) => s.businessId === biz.id && s.active);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <BusinessProfileClient
        business={sanitizeBusiness(biz)}
        products={products}
        services={services}
      />
      <Footer />
    </div>
  );
}
