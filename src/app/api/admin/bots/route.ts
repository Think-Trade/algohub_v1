import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { hasSupabaseConfig } from "@/lib/supabase-admin";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { botBucket } from "@/lib/site";
import { botStoragePath, proofImagePath, createBot } from "@/lib/bots";

export const runtime = "nodejs";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: NextRequest) {
  const adminSession = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL("/admin?section=bot&tab=new&error=setup", request.url), 303);
  }

  if (!isValidAdminSession(adminSession)) {
    return NextResponse.redirect(new URL("/admin?error=unauthorized", request.url), 303);
  }

  const formData = await request.formData();
  const name = formData.get("name")?.toString().trim() ?? "";
  const version = formData.get("version")?.toString().trim() || "v1.0";
  const description = formData.get("description")?.toString().trim() ?? "";
  const proofNotes = formData.get("proofNotes")?.toString().trim() ?? "";
  const priceUsd = Number(formData.get("priceUsd")?.toString().trim() || "149");
  const botFile = formData.get("botFile");
  const proofImage = formData.get("proofImage");
  const priceAmount = Math.round(priceUsd * 100);

  if (!name || !(botFile instanceof File) || botFile.size === 0) {
    return NextResponse.redirect(
      new URL("/admin?section=bot&tab=new&error=missing", request.url),
      303,
    );
  }

  try {
    const slug = slugify(name);
    const filePath = botStoragePath(slug, botFile.name);
    const fileBytes = new Uint8Array(await botFile.arrayBuffer());
    const supabase = getSupabaseAdmin();

    const { error: uploadError } = await supabase.storage
      .from(botBucket)
      .upload(filePath, fileBytes, {
        contentType: botFile.type || "application/octet-stream",
        upsert: true,
        cacheControl: "0",
      });

    if (uploadError) throw uploadError;

    let proofImageStoragePath: string | null = null;
    if (proofImage instanceof File && proofImage.size > 0) {
      const imgPath = proofImagePath(slug, proofImage.name);
      const imgBytes = new Uint8Array(await proofImage.arrayBuffer());
      const { error: imgError } = await supabase.storage
        .from(botBucket)
        .upload(imgPath, imgBytes, {
          contentType: proofImage.type || "image/png",
          upsert: true,
          cacheControl: "3600",
        });
      if (!imgError) proofImageStoragePath = imgPath;
    }

    await createBot({
      name, slug, version, description,
      file_path: filePath,
      proof_notes: proofNotes,
      proof_image_path: proofImageStoragePath,
      price_amount: priceAmount,
    });

    return NextResponse.redirect(
      new URL("/admin?section=bot&tab=list&success=created", request.url),
      303,
    );
  } catch (err) {
    console.error("Bot creation failed", err);
    return NextResponse.redirect(
      new URL("/admin?section=bot&tab=new&error=upload", request.url),
      303,
    );
  }
}
