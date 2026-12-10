import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Clock, MapPin, Phone } from "lucide-react";
import { sanitizeBusiness } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function BusinessesDirectoryPage() {
  const db = await readDB();
  const businesses = db.businesses.map(sanitizeBusiness);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e6e0ee] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3b0a66]">
              ZimMall Directory
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#1a0b2e]">
              Listed Zimbabwean Businesses
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5b516a]">
              Browse verified companies and service providers across Harare, Bulawayo, and beyond.
              Contact any business directly via WhatsApp with zero buyer fees.
            </p>
          </div>
          <Link
            href="/business/signin?mode=register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#f5a623] px-5 py-3 text-sm font-extrabold text-[#1a0b2e] transition hover:bg-[#df9011]"
          >
            <Building2 className="h-4 w-4" />
            <span>List Your Business</span>
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {businesses.map((biz) => {
            const productCount = db.products.filter(
              (p) => p.businessId === biz.id && p.listingStatus === "active"
            ).length;
            const serviceCount = db.services.filter(
              (s) => s.businessId === biz.id && s.active
            ).length;

            return (
              <div
                key={biz.id}
                className="flex flex-col justify-between rounded-2xl border border-[#e6e0ee] bg-white p-6 transition hover:border-[#3b0a66]/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white"
                        style={{ backgroundColor: biz.accentColor }}
                      >
                        {biz.logoInitials}
                      </div>
                      <div>
                        <h2 className="flex items-center gap-1.5 text-lg font-extrabold text-[#1a0b2e]">
                          <span>{biz.name}</span>
                          {biz.verified && <BadgeCheck className="h-4 w-4 text-[#15803d]" />}
                        </h2>
                        <p className="text-xs font-semibold text-[#3b0a66]">
                          {biz.category} · {biz.city}
                        </p>
                      </div>
                    </div>
                    {biz.featured && (
                      <span className="rounded-full bg-[#f5a623]/20 px-2.5 py-1 text-[11px] font-extrabold text-[#8a5700]">
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#5b516a]">{biz.description}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-[#5b516a]">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#3b0a66]" />
                      <span>{biz.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-[#3b0a66]" />
                      <span>
                        {biz.phone}
                        {biz.secondaryPhone ? ` / ${biz.secondaryPhone}` : ""}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#3b0a66]" />
                      <span>{biz.hours}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#e6e0ee] pt-4">
                  <div className="flex gap-3 text-xs font-bold text-[#5b516a]">
                    <span>{productCount} Products</span>
                    <span>·</span>
                    <span>{serviceCount} Services</span>
                  </div>
                  <Link
                    href={`/businesses/${biz.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b0a66] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#240540]"
                  >
                    <span>View Storefront</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
