import { notFound } from "next/navigation";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowRight, BadgeCheck, CircleCheck, FileCode2, Download } from "lucide-react";

import { getIndicatorBySlug, getIndicatorProofImageUrl, formatIndicatorPrice } from "@/lib/indicators";
import { checkoutEmail, product } from "@/lib/site";
import { hasSupabaseConfig } from "@/lib/supabase-admin";
import { BuyButton } from "@/components/buy-button";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export default async function IndicatorDetailPage({ params }: Props) {
  const { slug } = await params;
  if (!hasSupabaseConfig()) notFound();

  const indicator = await getIndicatorBySlug(slug).catch(() => null);
  if (!indicator) notFound();

  const proofImageUrl = indicator.proof_image_path
    ? await getIndicatorProofImageUrl(indicator.proof_image_path)
    : null;

  const isFree = indicator.price_amount === 0;

  return (
    <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/indicators" className="mb-8 inline-flex items-center gap-2 text-sm font-black text-black/50 hover:text-black hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All indicators
        </Link>

        {/* Hero */}
        <div className="mb-8 border-2 border-black bg-[#ff90e8] p-6 shadow-[10px_10px_0_#000] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="grid size-16 shrink-0 place-items-center border-2 border-black bg-white">
                <Activity className="size-8 text-[#ff90e8]" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border-2 border-black bg-[#ffc900] px-2 py-0.5 text-xs font-black">{indicator.version}</span>
                  <span className="inline-flex items-center gap-1 border-2 border-black bg-white px-2 py-0.5 text-xs font-black">
                    <CircleCheck className="size-3 text-[#23a094]" aria-hidden="true" />Active
                  </span>
                  {isFree && (
                    <span className="border-2 border-black bg-[#23a094] px-2 py-0.5 text-xs font-black text-white">FREE</span>
                  )}
                </div>
                <h1 className="mt-2 text-4xl font-black leading-none sm:text-5xl">{indicator.name}</h1>
                <div className="mt-2 flex items-center gap-4 text-xs text-black/60">
                  <div className="flex items-center gap-1">
                    <FileCode2 className="size-3" aria-hidden="true" />
                    <span className="font-mono">{indicator.file_path}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Download className="size-3" aria-hidden="true" />
                    <span className="font-bold">{indicator.downloads_count || 0} downloads</span>
                  </div>
                </div>
              </div>
            </div>
            {isFree ? (
              <a
                href={`/api/download-free?type=indicator&slug=${indicator.slug}`}
                download
                className="inline-flex shrink-0 items-center gap-2 border-2 border-black bg-[#0d0d0d] px-6 py-4 text-lg font-black text-white shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
              >
                Download now - Free
                <Download className="size-5" aria-hidden="true" />
              </a>
            ) : (
              <BuyButton productType="indicator" productSlug={indicator.slug} priceAmount={indicator.price_amount} />
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Description */}
          <section className="border-2 border-black bg-white p-6 shadow-[6px_6px_0_#000] sm:p-8">
            <p className="mb-4 text-xs font-black uppercase tracking-widest text-black/40">Description</p>
            {indicator.description
              ? <p className="text-base font-semibold leading-8 text-black/70">{indicator.description}</p>
              : <p className="italic text-black/30">No description provided.</p>}
          </section>

          {/* Proof of testing */}
          <section className="border-2 border-black bg-white shadow-[6px_6px_0_#000]">
            <div className="flex items-center gap-3 border-b-2 border-black p-5 sm:p-6">
              <div className="grid size-10 place-items-center border-2 border-black bg-[#ffc900]">
                <BadgeCheck className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-black/40">Verified</p>
                <h2 className="text-2xl font-black leading-none">Proof of Testing</h2>
              </div>
            </div>

            {indicator.proof_notes || proofImageUrl ? (
              <div className="grid gap-0 lg:grid-cols-2">
                {indicator.proof_notes && (
                  <div className={`p-6 sm:p-8 ${proofImageUrl ? "border-b-2 border-black lg:border-b-0 lg:border-r-2" : ""}`}>
                    <p className="mb-4 text-xs font-black uppercase tracking-widest text-black/40">Test results</p>
                    <div className="border-2 border-black bg-[#f7f0e6] p-4">
                      <p className="whitespace-pre-wrap font-mono text-sm leading-7 text-black/70">{indicator.proof_notes}</p>
                    </div>
                  </div>
                )}
                {proofImageUrl && (
                  <div className="p-6 sm:p-8">
                    <p className="mb-4 text-xs font-black uppercase tracking-widest text-black/40">Chart / screenshot</p>
                    <div className="border-2 border-black bg-[#f7f0e6] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={proofImageUrl} alt={`Proof of testing for ${indicator.name}`} className="w-full border-2 border-black object-contain" />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm font-bold text-black/30">No proof of testing provided yet.</p>
              </div>
            )}
          </section>

          {/* CTA */}
          <section className="border-2 border-black bg-[#0d0d0d] p-6 shadow-[6px_6px_0_#000] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-white/40">
                  {isFree ? "Free to use" : "Ready to get started?"}
                </p>
                <p className="mt-1 text-2xl font-black text-white">
                  {isFree ? `Get ${indicator.name} — Free` : `Get ${indicator.name} — ${formatIndicatorPrice(indicator.price_amount)}`}
                </p>
                <p className="mt-2 text-sm font-semibold text-white/50">
                  {isFree ? "Contact us to receive your download link." : "Private download link delivered after payment."}
                </p>
              </div>
              {isFree ? (
                <a
                  href={`/api/download-free?type=indicator&slug=${indicator.slug}`}
                  download
                  className="inline-flex items-center gap-2 border-2 border-white bg-[#ff90e8] px-6 py-4 font-black text-black shadow-[6px_6px_0_#fff] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#fff]"
                >
                  Download now - Free
                  <Download className="size-5" aria-hidden="true" />
                </a>
              ) : (
                <BuyButton productType="indicator" productSlug={indicator.slug} priceAmount={indicator.price_amount} />
              )}
            </div>
          </section>
        </div>
      </div>


    </main>
  );
}
