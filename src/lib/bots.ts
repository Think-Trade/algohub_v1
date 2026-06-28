import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { botBucket } from "@/lib/site";

export type Bot = {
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

export function formatPrice(cents: number): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(0)}`;
}

export const formatBotPrice = formatPrice;

export async function getBotBySlug(slug: string): Promise<Bot | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("bots")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle<Bot>();
  if (error) throw error;
  return data;
}

export async function listBots(
  options?: { page?: number; pageSize?: number; status?: string; search?: string; sortBy?: string }
): Promise<{ bots: Bot[]; total: number }> {
  const supabase = getSupabaseAdmin();
  let query = supabase.from("bots").select("*", { count: "exact" });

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

  return { bots: data ?? [], total: count ?? 0 };
}

export async function createBot(
  bot: Pick<Bot, "name" | "slug" | "version" | "description" | "file_path" | "proof_notes" | "proof_image_path" | "price_amount">,
): Promise<Bot> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("bots")
    .insert({ ...bot, status: "active" })
    .select()
    .single<Bot>();
  if (error) throw error;
  return data;
}

export async function deleteBot(id: string, filePath: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  await supabase.storage.from(botBucket).remove([filePath]);
  const { error } = await supabase.from("bots").delete().eq("id", id);
  if (error) throw error;
}

export function botStoragePath(slug: string, fileName: string): string {
  return `bots/${slug}/${fileName}`;
}

export function proofImagePath(slug: string, fileName: string): string {
  return `bots/${slug}/proof/${fileName}`;
}

export async function getProofImageUrl(imagePath: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(botBucket)
    .createSignedUrl(imagePath, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

export async function incrementBotDownloads(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data: bot } = await supabase.from("bots").select("downloads_count").eq("id", id).maybeSingle();
  if (bot) {
    await supabase.from("bots").update({ downloads_count: (bot.downloads_count || 0) + 1 }).eq("id", id);
  }
}
