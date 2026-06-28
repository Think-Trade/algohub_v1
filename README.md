# AlphaGrid EA Storefront

Next.js storefront for selling an MQL5 expert advisor auto trading bot. The UI uses a Gumroad-inspired commerce style: bold black outlines, warm blocks, chunky buttons, and playful product cards, while keeping the branding original.

## Stack

- Next.js App Router
- Tailwind CSS
- Supabase Storage for the private `.ex5` bot file
- Supabase Postgres for purchase records
- Stripe Checkout for payment

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment example:

```bash
cp .env.example .env.local
```

3. In Supabase SQL Editor, run:

```sql
-- Paste supabase/schema.sql
```

4. Upload your compiled MQL5 EA file to the private bucket:

```text
Bucket: ea-bot-files
Path: mql5/alphagrid-ea.ex5
```

5. Create a Stripe product and price, then set `STRIPE_PRICE_ID`.

6. Add a Stripe webhook pointing to:

```text
https://your-domain.com/api/stripe/webhook
```

Subscribe to:

```text
checkout.session.completed
```

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Auth pages

- Login: `http://localhost:3000/login`
- Register: `http://localhost:3000/register`

Required environment variable for browser auth:

- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Admin dashboard

Visit `http://localhost:3000/admin` to unlock the admin console, upload a new compiled bot file, and review the latest customer purchases.

Required environment variable:

- `ADMIN_EMAIL` - admin login email used by the dashboard
- `ADMIN_PASSWORD` - admin login password used by the dashboard

The admin console reads from the `purchases` table to show buyer email, payment status, license key, and download token for each order.

## Important Security Note

`SUPABASE_SERVICE_ROLE_KEY` is used only in server routes and must never be exposed in client components or browser code. The bucket should stay private; `/api/download` generates short-lived signed URLs after it finds a paid purchase.
