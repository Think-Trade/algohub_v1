import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  buildAdminCookieOptions,
  getAdminEmail,
  isValidAdminCredentials,
} from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const adminEmail = formData.get("email")?.toString().trim();
  const adminPassword = formData.get("password")?.toString();
  const expectedAdminEmail = getAdminEmail();

  if (!expectedAdminEmail || !adminEmail || !adminPassword || !isValidAdminCredentials(adminEmail, adminPassword)) {
    return NextResponse.redirect(new URL("/admin?error=unauthorized", request.url), 303);
  }

  const response = NextResponse.redirect(new URL("/admin?success=authenticated", request.url), 303);
  response.cookies.set(ADMIN_SESSION_COOKIE, expectedAdminEmail, buildAdminCookieOptions());

  return response;
}