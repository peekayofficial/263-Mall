import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#e6e0ee] bg-[#1a0b2e] text-white">
      <div className="zim-stripe h-[3px] w-full" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <div className="inline-block rounded-xl bg-white px-3.5 py-2">
            <img
              src="/zimmall-logo.png"
              alt="ZimMall"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
            Zimbabwe&apos;s marketplace where shoppers order free via WhatsApp and local businesses
            showcase services, capture clients, and pay transparent fees to list products online.
          </p>
          <p className="mt-3 text-xs font-semibold text-[#f5a623]">
            Zero buyer checkout fees · Verified local merchants
          </p>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#f5a623]">Marketplace</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/#products" className="hover:text-white">
                Order Products
              </Link>
            </li>
            <li>
              <Link href="/#services" className="hover:text-white">
                Find Services
              </Link>
            </li>
            <li>
              <Link href="/businesses" className="hover:text-white">
                Business Directory
              </Link>
            </li>
            <li>
              <Link href="/news" className="hover:text-white">
                ZimBusiness News
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#f5a623]">For Businesses</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/business/signin" className="hover:text-white">
                Business Sign In
              </Link>
            </li>
            <li>
              <Link href="/business/signin?mode=register" className="hover:text-white">
                List Your Business
              </Link>
            </li>
            <li>
              <Link href="/business/dashboard" className="hover:text-white">
                Paid Listing Plans
              </Link>
            </li>
            <li>
              <Link href="/businesses/print-circuit" className="hover:text-white">
                Print Circuit Storefront
              </Link>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-white/15 bg-white/5 p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#f5a623]">
              Featured Anchor Partner
            </span>
            <a
              href="https://printcircuit.co.zw"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-white/80 underline hover:text-white"
            >
              printcircuit.co.zw
            </a>
          </div>
          <p className="mt-2 text-base font-bold">Print Circuit (Printcircuit Enterprises Pvt Ltd)</p>
          <ul className="mt-3 space-y-2 text-xs text-white/80">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
              <span>61 Mendel, Avondale, Harare, Zimbabwe</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
              <span>+263 78 872 3331 / +263 71 776 1048</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
              <span>sales@printcircuit.co.zw</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
              <span>Mon–Fri 8:00–17:00 · Sat 9:00–13:00</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} ZimMall · Built with Print Circuit Harare · Shop. Discover. Connect.
      </div>
    </footer>
  );
}
