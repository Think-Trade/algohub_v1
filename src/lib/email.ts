import { Resend } from "resend";
import { product, siteUrl } from "@/lib/site";
import type { PurchaseRecord } from "@/lib/orders";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmationEmail(purchase: PurchaseRecord) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY is not configured. Email will not be sent.");
    return;
  }

  const downloadLink = `${siteUrl}/api/download?token=${purchase.download_token}`;

  try {
    const { data, error } = await resend.emails.send({
      from: "AlgoHub <onboarding@resend.dev>", // Replace with your verified domain
      to: [purchase.email],
      subject: `Your ${product.name} Order Confirmation & Download`,
      html: `
        <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
          <h1 style="color: #23a094;">Thank you for your purchase!</h1>
          <p>Your payment for <strong>${product.name}</strong> has been confirmed.</p>
          
          <div style="background-color: #f7f0e6; padding: 20px; border: 2px solid #000; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; font-weight: bold; text-transform: uppercase; font-size: 12px; letter-spacing: 1px;">Your License Key</p>
            <p style="margin: 0; font-family: monospace; font-size: 20px; font-weight: bold;">${purchase.license_key}</p>
          </div>

          <a href="${downloadLink}" style="display: inline-block; background-color: #ffc900; color: #000; font-weight: bold; text-decoration: none; padding: 15px 25px; border: 2px solid #000; box-shadow: 4px 4px 0 #000; margin-bottom: 20px;">
            Download ${product.fileName}
          </a>

          <h2 style="border-bottom: 2px solid #000; padding-bottom: 10px; margin-top: 30px;">Installation Guide</h2>
          <ol style="padding-left: 20px; line-height: 1.6;">
            <li>Download the EA file using the button above.</li>
            <li>Open MetaTrader 5 and go to <strong>File > Open Data Folder</strong>.</li>
            <li>Navigate to <strong>MQL5 > Experts</strong> and paste the downloaded file.</li>
            <li>Refresh your Navigator panel in MT5.</li>
            <li>Drag the EA onto your desired chart.</li>
            <li>Enter your License Key exactly as shown above in the EA's inputs tab.</li>
            <li>Make sure "Allow Algo Trading" is enabled!</li>
          </ol>
          
          <p style="margin-top: 40px; font-size: 14px; color: #666;">
            If you have any questions or need support, reply to this email!
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend Email Error:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to send order confirmation email:", error);
    throw error;
  }
}
