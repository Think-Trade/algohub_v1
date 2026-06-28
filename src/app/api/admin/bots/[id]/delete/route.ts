import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { hasSupabaseConfig } from "@/lib/supabase-admin";
import { deleteBot } from "@/lib/bots";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const adminSession = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL("/admin?section=bot&tab=list&error=setup", request.url), 303);
  }

  if (!isValidAdminSession(adminSession)) {
    return NextResponse.redirect(new URL("/admin?error=unauthorized", request.url), 303);
  }

  const { id } = await params;

  try {
    const supabase = getSupabaseAdmin();
    const { data: bot } = await supabase
      .from("bots")
      .select("file_path")
      .eq("id", id)
      .single();

    await deleteBot(id, bot?.file_path ?? "");

    return NextResponse.redirect(
      new URL("/admin?section=bot&tab=list&success=deleted", request.url),
      303,
    );
  } catch (err) {
    console.error("Bot delete failed", err);
    return NextResponse.redirect(
      new URL("/admin?section=bot&tab=list&error=delete", request.url),
      303,
    );
  }
}
