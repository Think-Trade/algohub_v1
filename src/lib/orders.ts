import { randomBytes, randomUUID } from "node:crypto";

import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { botBucket, botFilePath, product } from "@/lib/site";

export type PurchaseRecord = {
  id: string;
  email: string;
  status: string;
  product_slug: string;
  download_token: string;
  license_key: string;
  baray_intent_id: string | null;
  baray_bank_code: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminPurchaseSummary = {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  uniqueCustomers: number;
  latestOrderAt: string | null;
};

export type AdminPurchasePage = {
  purchases: PurchaseRecord[];
  total: number;
  page: number;
  pageSize: number;
};

export function createDownloadToken() {
  return randomBytes(24).toString("hex");
}

export function createLicenseKey() {
  return `EA-${randomUUID().slice(0, 8).toUpperCase()}-${randomUUID()
    .slice(0, 8)
    .toUpperCase()}`;
}

export async function findPurchaseByBarayIntent(intentId: string) {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("purchases")
    .select("*")
    .eq("baray_intent_id", intentId)
    .eq("product_slug", product.slug)
    .maybeSingle<PurchaseRecord>();

  if (error) {
    throw error;
  }

  return data;
}

export async function findPurchaseById(id: string) {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("purchases")
    .select("*")
    .eq("id", id)
    .maybeSingle<PurchaseRecord>();

  if (error) {
    throw error;
  }

  return data;
}

export async function createPendingPurchase(email: string, productSlug: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("purchases")
    .insert({
      email,
      product_slug: productSlug,
      status: "pending",
    })
    .select()
    .single<PurchaseRecord>();

  if (error) throw error;
  return data;
}

export async function updatePurchaseWithBarayIntent(id: string, intentId: string) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("purchases")
    .update({ baray_intent_id: intentId })
    .eq("id", id);
    
  if (error) throw error;
}

export async function markPurchasePaid(id: string, bankCode: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("purchases")
    .update({ 
      status: "paid",
      baray_bank_code: bankCode 
    })
    .eq("id", id)
    .select()
    .single<PurchaseRecord>();
    
  if (error) throw error;
  return data;
}

export async function getAdminPurchaseSummary() {
  const supabase = getSupabaseAdmin();

  const [
    { count: totalOrders },
    { count: paidOrders },
    { count: pendingOrders },
    { data: latestOrder },
    { data: customerRows },
  ] = await Promise.all([
    supabase.from("purchases").select("id", { count: "exact", head: true }).eq("product_slug", product.slug),
    supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("product_slug", product.slug)
      .eq("status", "paid"),
    supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("product_slug", product.slug)
      .eq("status", "pending"),
    supabase
      .from("purchases")
      .select("created_at")
      .eq("product_slug", product.slug)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase.from("purchases").select("email").eq("product_slug", product.slug),
  ]);

  return {
    totalOrders: totalOrders ?? 0,
    paidOrders: paidOrders ?? 0,
    pendingOrders: pendingOrders ?? 0,
    uniqueCustomers: new Set((customerRows ?? []).map((row) => row.email.toLowerCase())).size,
    latestOrderAt: latestOrder?.[0]?.created_at ?? null,
  } satisfies AdminPurchaseSummary;
}

export async function getAdminPurchasePage({
  query,
  status,
  page,
  pageSize,
}: {
  query?: string;
  status?: string;
  page: number;
  pageSize: number;
}): Promise<AdminPurchasePage> {
  const supabase = getSupabaseAdmin();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let purchaseQuery = supabase
    .from("purchases")
    .select("*", { count: "exact" })
    .eq("product_slug", product.slug)
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    purchaseQuery = purchaseQuery.eq("status", status);
  }

  if (query) {
    purchaseQuery = purchaseQuery.ilike("email", `%${query}%`);
  }

  const { data, count, error } = await purchaseQuery.range(from, to);

  if (error) {
    throw error;
  }

  return {
    purchases: data ?? [],
    total: count ?? 0,
    page,
    pageSize,
  } satisfies AdminPurchasePage;
}

export async function findPaidPurchaseByToken(token: string) {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("purchases")
    .select("*")
    .eq("download_token", token)
    .eq("product_slug", product.slug)
    .eq("status", "paid")
    .maybeSingle<PurchaseRecord>();

  if (error) {
    throw error;
  }

  return data;
}

export async function createSignedBotUrl() {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase.storage
    .from(botBucket)
    .createSignedUrl(botFilePath, 60 * 5, {
      download: product.fileName,
    });

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function getPurchasesByEmail(email: string) {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("purchases")
    .select("*")
    .eq("email", email)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data as PurchaseRecord[];
}
