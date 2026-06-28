import { NextResponse, type NextRequest } from "next/server";
import { getBotBySlug, incrementBotDownloads } from "@/lib/bots";
import { getIndicatorBySlug, incrementIndicatorDownloads } from "@/lib/indicators";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const slug = request.nextUrl.searchParams.get("slug");

  if (!type || !slug) {
    return new NextResponse("Missing type or slug", { status: 400 });
  }

  try {
    if (type === "bot") {
      const bot = await getBotBySlug(slug);
      if (!bot) return new NextResponse("Not found", { status: 404 });
      if (bot.price_amount > 0) return new NextResponse("Not free", { status: 403 });
      
      await incrementBotDownloads(bot.id);
      
      const fileUrl = new URL(`/Tools20/${bot.file_path}`, request.url);
      return NextResponse.redirect(fileUrl, 303);
    } 
    
    if (type === "indicator") {
      const indicator = await getIndicatorBySlug(slug);
      if (!indicator) return new NextResponse("Not found", { status: 404 });
      if (indicator.price_amount > 0) return new NextResponse("Not free", { status: 403 });
      
      await incrementIndicatorDownloads(indicator.id);
      
      const fileUrl = new URL(`/Tools20/${indicator.file_path}`, request.url);
      return NextResponse.redirect(fileUrl, 303);
    }

    return new NextResponse("Invalid type", { status: 400 });
  } catch (error) {
    console.error("Free download route failed", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
