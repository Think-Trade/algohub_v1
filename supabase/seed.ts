import { createClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "node:crypto";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const PRODUCT_SLUG = "alphagrid-ea";

function token() {
  return randomBytes(24).toString("hex");
}

function licenseKey() {
  return `EA-${randomUUID().slice(0, 8).toUpperCase()}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

const rows = [
  {
    email: "alice@trader.com",
    status: "paid",
    product_slug: PRODUCT_SLUG,
    baray_intent_id: `itn_test_seed_${randomBytes(8).toString("hex")}`,
    baray_bank_code: "aba",
    download_token: token(),
    license_key: licenseKey(),
  },
  {
    email: "bob@fx-trader.io",
    status: "paid",
    product_slug: PRODUCT_SLUG,
    baray_intent_id: `itn_test_seed_${randomBytes(8).toString("hex")}`,
    baray_bank_code: "acleda",
    download_token: token(),
    license_key: licenseKey(),
  },
  {
    email: "carol@mt5user.net",
    status: "paid",
    product_slug: PRODUCT_SLUG,
    baray_intent_id: `itn_test_seed_${randomBytes(8).toString("hex")}`,
    baray_bank_code: "wing",
    download_token: token(),
    license_key: licenseKey(),
  },
  {
    email: "dave@grids.dev",
    status: "pending",
    product_slug: PRODUCT_SLUG,
    baray_intent_id: `itn_test_seed_${randomBytes(8).toString("hex")}`,
    baray_bank_code: null,
    download_token: token(),
    license_key: licenseKey(),
  },
  {
    email: "eve@algotrader.com",
    status: "pending",
    product_slug: PRODUCT_SLUG,
    baray_intent_id: `itn_test_seed_${randomBytes(8).toString("hex")}`,
    baray_bank_code: null,
    download_token: token(),
    license_key: licenseKey(),
  },
];

const { data, error } = await supabase.from("purchases").insert(rows).select("id, email, status");

if (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
}

console.log(`Seeded ${data?.length ?? 0} purchase records:`);
for (const row of data ?? []) {
  console.log(`  [${row.status}] ${row.email} → ${row.id}`);
}
