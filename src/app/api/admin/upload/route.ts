import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdmin, hasSupabaseConfig } from "@/lib/supabase-admin";
import { botBucket, botFilePath } from "@/lib/site";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const botFile = formData.get("botFile");
  const adminSession = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL("/admin?error=setup", request.url), 303);
  }

  if (!isValidAdminSession(adminSession)) {
    return NextResponse.redirect(new URL("/admin?error=unauthorized", request.url), 303);
  }

  if (!(botFile instanceof File) || botFile.size === 0) {
    return NextResponse.redirect(new URL("/admin?error=missing", request.url), 303);
  }

  try {
    const supabase = getSupabaseAdmin();
    const fileBytes = new Uint8Array(await botFile.arrayBuffer());

    const { error } = await supabase.storage.from(botBucket).upload(botFilePath, fileBytes, {
      contentType: botFile.type || "application/octet-stream",
      upsert: true,
      cacheControl: "0",
    });

    if (error) {
      throw error;
    }

    return NextResponse.redirect(new URL("/admin?success=uploaded", request.url), 303);
  } catch (error) {
    console.error("Admin upload failed", error);
    return NextResponse.redirect(new URL("/admin?error=upload", request.url), 303);
  }
}