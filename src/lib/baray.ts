import crypto from "node:crypto";

const BARAY_API_KEY = process.env.BARAY_API_KEY!;
const BARAY_SK = process.env.BARAY_SK!;
const BARAY_IV = process.env.BARAY_IV!;
const BARAY_URL = process.env.BARAY_URL || "https://api.baray.io";

export function encryptPayload(payload: any, sk: string, iv: string): string {
  const key = Buffer.from(sk, "base64");
  const ivBuffer = Buffer.from(iv, "base64");
  const plaintext = JSON.stringify(payload);

  const cipher = crypto.createCipheriv("aes-256-cbc", key, ivBuffer);
  let encrypted = cipher.update(plaintext, "utf8");
  encrypted = Buffer.concat([encrypted, cipher.final()]);

  return encrypted.toString("base64");
}

export function decryptOrderId(encryptedOrderId: string, sk: string, iv: string): string {
  const key = Buffer.from(sk, "base64");
  const ivBuffer = Buffer.from(iv, "base64");
  const encryptedData = Buffer.from(encryptedOrderId, "base64");

  const decipher = crypto.createDecipheriv("aes-256-cbc", key, ivBuffer);
  let decrypted = decipher.update(encryptedData);
  decrypted = Buffer.concat([decrypted, decipher.final()]);

  return decrypted.toString("utf8");
}

export async function createPaymentIntent({
  amount,
  currency = "USD",
  orderId,
  customSuccessUrl,
}: {
  amount: string;
  currency?: "USD" | "KHR";
  orderId: string;
  customSuccessUrl?: string;
}) {
  const payload = {
    amount,
    currency,
    order_id: orderId,
    custom_success_url: customSuccessUrl,
  };

  const encryptedData = encryptPayload(payload, BARAY_SK, BARAY_IV);

  const response = await fetch(`${BARAY_URL}/pay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": BARAY_API_KEY,
    },
    body: JSON.stringify({ data: encryptedData }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Baray API Error: ${response.status} - ${errorData.error || response.statusText}`);
  }

  const data = await response.json();
  return data;
}
