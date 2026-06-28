import Link from "next/link";
import { CheckCircle2, Download, Hourglass, KeyRound } from "lucide-react";

import { findPurchaseById } from "@/lib/orders";
import { hasSupabaseConfig } from "@/lib/supabase-admin";
import { product } from "@/lib/site";

type SuccessPageProps = {
  searchParams: Promise<{
    order_id?: string;
  }>;
};

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const orderId = params.order_id;
  const canLookup = Boolean(orderId && hasSupabaseConfig());
  const purchase = canLookup && orderId ? await findPurchaseById(orderId) : null;

  return (
    <main className="grid min-h-screen place-items-center bg-[#ffc900] px-4 py-10 text-black">
      <section className="w-full max-w-2xl border-2 border-black bg-[#f7f0e6] p-6 shadow-[10px_10px_0_#000] sm:p-8">
        <div className="mb-6 flex items-center gap-3 border-b-2 border-black pb-5">
          <CheckCircle2 className="size-10" aria-hidden="true" />
          <div>
            <p className="text-sm font-black uppercase">Payment complete</p>
            <h1 className="text-4xl font-black leading-none">Your EA is almost ready.</h1>
          </div>
        </div>

        {purchase ? (
          <div className="space-y-5">
            <div className="border-2 border-black bg-white p-4">
              <p className="text-sm font-black uppercase">License key</p>
              <p className="mt-1 break-all font-mono text-xl font-black">{purchase.license_key}</p>
            </div>
            <Link
              href={`/api/download?token=${purchase.download_token}`}
              className="inline-flex w-full items-center justify-center gap-2 border-2 border-black bg-[#23a094] px-5 py-4 text-lg font-black text-white shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
            >
              Download {product.fileName}
              <Download className="size-5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex gap-3 border-2 border-black bg-white p-4 font-bold">
              <Hourglass className="mt-1 size-6 shrink-0" aria-hidden="true" />
              <p>
                The order was received, but the buyer record is not visible yet. This usually means
                the Baray webhook is still processing or the order system is not yet configured.
              </p>
            </div>
            <Link
              href="/download"
              className="inline-flex items-center gap-2 border-2 border-black bg-[#ff90e8] px-5 py-3 font-black shadow-[5px_5px_0_#000]"
            >
              Enter a download token
              <KeyRound className="size-5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
