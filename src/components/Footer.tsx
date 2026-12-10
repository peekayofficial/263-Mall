import Link from "next/link";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer
      className="mt-auto text-white"
      style={{ background: "linear-gradient(180deg, #240540 0%, #120224 100%)" }}
    >
      <div className="zim-stripe h-[3px] w-full" />

      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
        {/* Col 1: Brand + Print Circuit Details */}
        <div className="lg:col-span-5">
          <div className="inline-block rounded-xl bg-white px-3.5 py-2">
            <BrandLogo />
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
            263 Mall connects Zimbabwean shoppers with verified local businesses and services.
            Order products free via WhatsApp while businesses list their storefronts and pay
            transparent fees to publish products.
          </p>

          <div className="mt-5 rounded-xl border border-white/15 bg-white/5 p-4 text-xs text-white/85">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold uppercase tracking-wider text-[#f5a623]">
                Anchor Partner · Print Circuit
              </span>
              <a
                href="https://printcircuit.co.zw"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white"
              >
                printcircuit.co.zw
              </a>
            </div>
            <div className="mt-2.5 space-y-1.5">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <span>61 Mendel, Avondale, Harare, Zimbabwe</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <span>+263 78 872 3331 / +263 71 776 1048</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <span>sales@printcircuit.co.zw</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <span>Mon–Fri 8:00–17:00 · Sat 9:00–13:00</span>
              </p>
            </div>
          </div>
        </div>

        {/* Col 2: For Sellers */}
        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#f5a623]">For Sellers</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/business/signin?mode=register" className="hover:text-white">
                List Your Business
              </Link>
            </li>
            <li>
              <Link href="/business/signin" className="hover:text-white">
                Business Sign In
              </Link>
            </li>
            <li>
              <Link href="/business/dashboard" className="hover:text-white">
                Paid Listing Plans
              </Link>
            </li>
            <li>
              <Link href="/business/dashboard" className="hover:text-white">
                Merchant Dashboard
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: For Buyers */}
        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#f5a623]">For Buyers</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/#shops" className="hover:text-white">
                Browse Shops
              </Link>
            </li>
            <li>
              <Link href="/#products" className="hover:text-white">
                Order Products
              </Link>
            </li>
            <li>
              <Link href="/#services" className="hover:text-white">
                Hire Services
              </Link>
            </li>
            <li>
              <Link href="/businesses/print-circuit" className="hover:text-white">
                Print Circuit Store
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: News & Cities */}
        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#f5a623]">
            263 Mall &amp; News
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/news" className="hover:text-white">
                ZimBusiness News
              </Link>
            </li>
            <li>
              <Link href="/businesses?city=Harare" className="hover:text-white">
                Shops in Harare
              </Link>
            </li>
            <li>
              <Link href="/businesses?city=Bulawayo" className="hover:text-white">
                Shops in Bulawayo
              </Link>
            </li>
            <li>
              <a
                href="https://wa.me/263788723331"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#f5a623] hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Support</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Shop263-style Trust Strip */}
      <div className="bg-black/25 px-4 py-3.5">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-semibold text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#f5a623]" />
            <span>Zero buyer order fees</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#f5a623]" />
            <span>EcoCash · InnBucks · Paynow</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle className="h-4 w-4 text-[#f5a623]" />
            <span>WhatsApp-ready shops</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#f5a623]" />
            <span>All 10 Zimbabwe provinces</span>
          </span>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} 263 Mall · Powered by Print Circuit Harare · Shop. Discover.
        Connect.
      </div>
    </footer>
  );
}
