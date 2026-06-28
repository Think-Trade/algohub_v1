import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { hasSupabaseConfig, getSupabaseAdmin } from "@/lib/supabase-admin";
import { deleteIndicator } from "@/lib/indicators";

export const runtime = "nodejs";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminSession = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!hasSupabaseConfig()) return NextResponse.redirect(new URL("/admin?section=indicators&tab=list&error=setup", request.url), 303);
  if (!isValidAdminSession(adminSession)) return NextResponse.redirect(new URL("/admin?error=unauthorized", request.url), 303);

  const { id } = await params;
  try {
    const supabase = getSupabaseAdmin();
    const { data: indicator } = await supabase.from("indicators").select("file_path").eq("id", id).single();
    await deleteIndicator(id, indicator?.file_path ?? "");
    return NextResponse.redirect(new URL("/admin?section=indicators&tab=list&success=deleted", request.url), 303);
  } catch (err) {
    console.error("Indicator delete failed", err);
    return NextResponse.redirect(new URL("/admin?section=indicators&tab=list&error=delete", request.url), 303);
  }
}
