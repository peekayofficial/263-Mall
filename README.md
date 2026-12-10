# 263 Mall — Shop. Discover. Connect.

**263 Mall** is a mobile-first Zimbabwean online marketplace and business directory built with Next.js, TypeScript, and Tailwind CSS. Shoppers can browse shops by city, search products and services, and order via WhatsApp with **zero buyer platform fees**, while businesses sign in to showcase services, capture client leads, publish updates to **ZimBusiness News**, and pay listing fees to publish products online.

## Key Features

- **Shop263-Style City & Shop Directory:** Filter shops by city (`Harare`, `Bulawayo`, `Mutare`, etc.), province, seller type, rating, and verified status with sample product/service chips on every shop card.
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
- **Persistence:** Atomic JSON data store with serverless `/tmp` + in-memory fallback (`src/lib/db.ts`, auto-seeded from `src/lib/seed.ts`)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Live EcoCash Gateway Setup (Paynow Zimbabwe)

To enable live EcoCash USSD PIN prompts on the payer's phone, set these environment variables in `.env.local` (or Vercel → Project Settings → Environment Variables):

```env
PAYNOW_INTEGRATION_ID=your_paynow_integration_id
PAYNOW_INTEGRATION_KEY=your_paynow_integration_key
NEXT_PUBLIC_APP_URL=https://your-site.vercel.app
```

When Paynow keys are omitted, `/pay-ecocash` and the checkout modal run in Sandbox + Direct EcoCash (`0788723331`) mode.

### Demo Business Sign-In

Visit `/business/signin` and use the quick sign-in button or:
- **Email:** `sales@printcircuit.co.zw`
- **Password:** `printcircuit2026`
