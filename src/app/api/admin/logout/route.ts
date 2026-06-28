import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, buildAdminCookieOptions } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/admin?success=logged-out", request.url), 303);

  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    ...buildAdminCookieOptions(0),
    maxAge: 0,
    expires: new Date(0),
  });

  return response;
}