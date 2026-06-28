import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { botBucket } from "@/lib/site";
import { formatPrice } from "@/lib/bots";

export type Indicator = {
  id: string;
  name: string;
  slug: string;
  version: string;
  description: string;
  file_path: string;
  proof_notes: string;
  proof_image_path: string | null;
  price_amount: number;
  status: string;
  created_at: string;
  updated_at: string;
  downloads_count: number;
};

export const formatIndicatorPrice = formatPrice;

export async function listIndicators(
  options?: { page?: number; pageSize?: number; status?: string; search?: string; sortBy?: string }
): Promise<{ indicators: Indicator[]; total: number }> {
  const supabase = getSupabaseAdmin();
  let query = supabase.from("indicators").select("*", { count: "exact" });

  if (options?.status && options.status !== "all") {
    query = query.eq("status", options.status);
  }

  if (options?.search) {
    query = query.ilike("name", `%${options.search}%`);
  }

  if (options?.sortBy === "free") {
    query = query.eq("price", 0).order("downloads_count", { ascending: false });
  } else if (options?.sortBy === "newest") {
    query = query.order("created_at", { ascending: false });
  } else if (options?.sortBy === "price_asc") {
    query = query.order("price", { ascending: true });
  } else if (options?.sortBy === "price_desc") {
    query = query.order("price", { ascending: false });
  } else {
    // default: popular
    query = query.order("downloads_count", { ascending: false }).order("created_at", { ascending: false });
  }

  if (options?.page && options?.pageSize) {
    const from = (options.page - 1) * options.pageSize;
    const to = from + options.pageSize - 1;
    query = query.range(from, to);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return { indicators: data ?? [], total: count ?? 0 };
}

export async function getIndicatorBySlug(slug: string): Promise<Indicator | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("indicators")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle<Indicator>();
  if (error) throw error;
  return data;
}

export async function createIndicator(
  indicator: Pick<Indicator, "name" | "slug" | "version" | "description" | "file_path" | "proof_notes" | "proof_image_path" | "price_amount">,
): Promise<Indicator> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("indicators")
    .insert({ ...indicator, status: "active" })
    .select()
    .single<Indicator>();
  if (error) throw error;
  return data;
}

export async function deleteIndicator(id: string, filePath: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  await supabase.storage.from(botBucket).remove([filePath]);
  const { error } = await supabase.from("indicators").delete().eq("id", id);
  if (error) throw error;
}

export function indicatorStoragePath(slug: string, fileName: string): string {
  return `indicators/${slug}/${fileName}`;
}

export function indicatorProofImagePath(slug: string, fileName: string): string {
  return `indicators/${slug}/proof/${fileName}`;
}

export async function getIndicatorProofImageUrl(imagePath: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(botBucket)
    .createSignedUrl(imagePath, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

export async function incrementIndicatorDownloads(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data: indicator } = await supabase.from("indicators").select("downloads_count").eq("id", id).maybeSingle();
  if (indicator) {
    await supabase.from("indicators").update({ downloads_count: (indicator.downloads_count || 0) + 1 }).eq("id", id);
  }
}
