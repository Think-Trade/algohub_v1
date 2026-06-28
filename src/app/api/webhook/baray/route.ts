import { NextResponse, type NextRequest } from "next/server";
import { decryptOrderId } from "@/lib/baray";
import { markPurchasePaid } from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { encrypted_order_id, bank } = data;

    if (!encrypted_order_id) {
      return NextResponse.json({ error: "Missing encrypted_order_id" }, { status: 400 });
    }

    const orderId = decryptOrderId(
      encrypted_order_id,
      process.env.BARAY_SK!,
      process.env.BARAY_IV!
    );

    const purchase = await markPurchasePaid(orderId, bank || "unknown");

    // Send the email asynchronously so it doesn't delay the webhook response
    sendOrderConfirmationEmail(purchase).catch((err) => {
      console.error("Non-fatal: Failed to send post-payment email", err);
    });

    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("Baray Webhook Error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
