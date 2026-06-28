import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { hasSupabaseConfig, getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const adminSession = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!hasSupabaseConfig()) {
    return NextResponse.json({ error: "setup" }, { status: 503 });
  }

  if (!isValidAdminSession(adminSession)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const formData = await request.formData();

  const name = formData.get("name")?.toString().trim();
  const version = formData.get("version")?.toString().trim();
  const description = formData.get("description")?.toString().trim() ?? "";
  const proofNotes = formData.get("proofNotes")?.toString().trim() ?? "";
  const status = formData.get("status")?.toString().trim();
  const priceUsd = Number(formData.get("priceUsd")?.toString().trim() || "0");
  if (!name || !version || !status) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("bots")
    .update({
      name,
      version,
      description,
      proof_notes: proofNotes,
      status,
      price_amount: Math.round(priceUsd * 100),
    })
    .eq("id", id);

  if (error) {
    console.error("Bot update failed", error);
    return NextResponse.json({ error: "db" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
