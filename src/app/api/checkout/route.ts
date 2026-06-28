import { NextResponse, type NextRequest } from "next/server";

import { siteUrl } from "@/lib/site";
import { createPendingPurchase, updatePurchaseWithBarayIntent } from "@/lib/orders";
import { createPaymentIntent } from "@/lib/baray";
import { getBotBySlug } from "@/lib/bots";
import { product } from "@/lib/site";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const email = formData.get("email")?.toString().trim();
  const fullName = formData.get("fullName")?.toString().trim();
  const botSlug = formData.get("botSlug")?.toString().trim();

  if (!email || !fullName) {
    const back = botSlug ? `/checkout?bot=${botSlug}&error=missing` : "/checkout?error=missing";
    return NextResponse.redirect(new URL(back, request.url), 303);
  }

  try {
    const productSlug = botSlug || product.slug;
    
    let amountStr = product.price.replace(/[^0-9.]/g, "");
    let amount = Number(amountStr).toFixed(2);
    
    if (botSlug) {
      const bot = await getBotBySlug(botSlug);
      if (bot) {
        amount = Number(bot.price_amount).toFixed(2);
      }
    }

    // 1. Create a pending purchase
    const purchase = await createPendingPurchase(email, productSlug);

    // 2. Create Baray Intent
    const successUrl = `${siteUrl}/success?order_id=${purchase.id}`;
    const intentData = await createPaymentIntent({
      amount,
      orderId: purchase.id,
      customSuccessUrl: successUrl,
    });

    // 3. Update purchase with intent ID
    await updatePurchaseWithBarayIntent(purchase.id, intentData._id);

    // 4. Redirect to Baray Payment Page
    const payUrl = `https://pay.baray.io/${intentData._id}`;
    return NextResponse.redirect(payUrl, 303);
  } catch (error) {
    console.error("Checkout Error:", error);
    const back = botSlug ? `/checkout?bot=${botSlug}&error=payment_failed` : "/checkout?error=payment_failed";
    return NextResponse.redirect(new URL(back, request.url), 303);
  }
}
