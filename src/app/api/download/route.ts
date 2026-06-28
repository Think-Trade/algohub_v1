import { NextResponse, type NextRequest } from "next/server";

import { createSignedBotUrl, findPaidPurchaseByToken } from "@/lib/orders";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();

  if (!token) {
    return NextResponse.redirect(new URL("/download?error=missing", request.url), 303);
  }

  try {
    const purchase = await findPaidPurchaseByToken(token);

    if (!purchase) {
      return NextResponse.redirect(new URL("/download?error=invalid", request.url), 303);
    }

    const signedUrl = await createSignedBotUrl();
    return NextResponse.redirect(signedUrl, 303);
  } catch (error) {
    console.error("Download route failed", error);
    return NextResponse.redirect(new URL("/download?error=invalid", request.url), 303);
  }
}
