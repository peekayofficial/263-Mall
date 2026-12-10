<p align="center">
  <img src="./public/zimmall-logo.png" alt="ZimMall — Shop. Discover. Connect." width="320" />
</p>

# ZimMall — Shop. Discover. Connect.

**ZimMall** is a mobile-first Zimbabwean online marketplace and business hub built with Next.js, TypeScript, and Tailwind CSS. Shoppers can browse products and services and place orders via WhatsApp with **zero buyer platform fees**, while businesses sign in to showcase services, capture client leads, publish updates to **ZimBusiness News**, and pay listing fees to publish products online.

## Key Features

- **Zero-Fee Buyer Ordering via WhatsApp:** Buyers add products or request service quotes with `$0.00` platform fees. Checkout groups items per seller, logs the lead to the seller's dashboard, and generates a pre-filled `wa.me` WhatsApp order message.
- **USD & ZiG Display Toggle:** Live currency switcher across product catalogs and service starting prices.
- **Pre-Listed Anchor Business — Print Circuit:** Automatically seeded with details from [printcircuit.co.zw](https://printcircuit.co.zw) (*61 Mendel, Avondale, Harare · +263 78 872 3331 / +263 71 776 1048 · sales@printcircuit.co.zw*).
- **Business Portal & Paid Product Listings:**
  - Free business directory profile and service listings to attract clients.
  - Paid product listing tiers (`Pay-Per-Product $3`, `Starter $12/mo`, `Growth $28/mo`, `Featured Mall $55/mo`) with EcoCash, InnBucks, Paynow (Card / ZimSwitch), and Bank Transfer checkout + receipt history.
  - Merchant dashboard for managing WhatsApp client leads, products, services, store profile, and news updates.
- **ZimBusiness News:** Dedicated business & market news feed (`/news`) with article reader and merchant spotlight updates.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Persistence:** Atomic file-backed JSON data store (`data/zimmall-db.json`, auto-seeded on first run from `src/lib/seed.ts`)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

### Demo Business Sign-In

Visit `/business/signin` and use the quick sign-in button or:
- **Email:** `sales@printcircuit.co.zw`
- **Password:** `printcircuit2026`
