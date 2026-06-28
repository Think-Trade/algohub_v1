import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bot,
  CircleCheck,
  FileCode2,
  Download,
} from "lucide-react";

import { getBotBySlug, getProofImageUrl, formatBotPrice } from "@/lib/bots";
import { product } from "@/lib/site";
import { hasSupabaseConfig } from "@/lib/supabase-admin";
import { BuyButton } from "@/components/buy-button";

export const revalidate = 60;

type BotDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BotDetailPage({ params }: BotDetailPageProps) {
  const { slug } = await params;

  if (!hasSupabaseConfig()) notFound();

  const bot = await getBotBySlug(slug).catch(() => null);

  if (!bot) notFound();

  const proofImageUrl = bot.proof_image_path
    ? await getProofImageUrl(bot.proof_image_path)
    : null;

  return (
    <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d]">

      <div className="px-4 py-10 sm:px-8 lg:px-16">

        {/* Back link */}
        <Link
          href="/bots"
          className="mb-8 inline-flex items-center gap-2 text-sm font-black text-black/50 hover:text-black hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All bots
        </Link>

        {/* Single combined card */}
        <div className="border-2 border-black bg-white shadow-[10px_10px_0_#000]">

          {/* Hero */}
          <div className="border-b-2 border-black bg-[#23a094] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex items-start gap-5">
                <div className="grid size-16 shrink-0 place-items-center border-2 border-black bg-white">
                  <Bot className="size-8 text-[#23a094]" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border-2 border-black bg-[#ffc900] px-2 py-0.5 text-xs font-black">
                      {bot.version}
                    </span>
                    <span className="inline-flex items-center gap-1 border-2 border-black bg-white px-2 py-0.5 text-xs font-black">
                      <CircleCheck className="size-3 text-[#23a094]" aria-hidden="true" />
                      Active
                    </span>
                  </div>
                  <h1 className="mt-2 text-4xl font-black leading-none text-white sm:text-5xl">
                    {bot.name}
                  </h1>
                  <div className="mt-2 flex items-center gap-4 text-xs text-white/60">
                    <div className="flex items-center gap-1">
                      <FileCode2 className="size-3" aria-hidden="true" />
                      <span className="font-mono">{bot.file_path}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Download className="size-3" aria-hidden="true" />
                      <span className="font-bold">{bot.downloads_count || 0} downloads</span>
                    </div>
                  </div>
                </div>
              </div>
              {bot.price_amount === 0 ? (
                <a
                  href={`/api/download-free?type=bot&slug=${bot.slug}`}
                  download
                  className="inline-flex shrink-0 items-center gap-2 border-2 border-black bg-[#ffc900] px-6 py-4 text-lg font-black text-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
                >
                  Download now - Free
                  <Download className="size-5" aria-hidden="true" />
                </a>
              ) : (
                <BuyButton productType="bot" productSlug={bot.slug} priceAmount={bot.price_amount} />
              )}
            </div>
          </div>

          {/* Description */}
          <div className="border-b-2 border-black p-6 sm:p-8">
            <p className="mb-4 text-xs font-black uppercase tracking-widest text-black/40">
              Description
            </p>
            {bot.description ? (
              <p className="text-base font-semibold leading-8 text-black/70">
                {bot.description}
              </p>
            ) : (
              <p className="italic text-black/30">No description provided.</p>
            )}
          </div>

          {/* Proof of testing */}
          <div>
            <div className="flex items-center gap-3 border-b-2 border-black p-5 sm:p-6">
              <div className="grid size-10 place-items-center border-2 border-black bg-[#ffc900]">
                <BadgeCheck className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-black/40">Verified</p>
                <h2 className="text-2xl font-black leading-none">Proof of Testing</h2>
              </div>
            </div>

            {bot.proof_notes || proofImageUrl ? (
              <div className="grid gap-0 lg:grid-cols-2">
                {bot.proof_notes && (
                  <div className={`p-6 sm:p-8 ${proofImageUrl ? "border-b-2 border-black lg:border-b-0 lg:border-r-2" : ""}`}>
                    <p className="mb-4 text-xs font-black uppercase tracking-widest text-black/40">
                      Backtest results
                    </p>
                    <div className="border-2 border-black bg-[#f7f0e6] p-4">
                      <p className="whitespace-pre-wrap font-mono text-sm leading-7 text-black/70">
                        {bot.proof_notes}
                      </p>
                    </div>
                  </div>
                )}
                {proofImageUrl && (
                  <div className="p-6 sm:p-8">
                    <p className="mb-4 text-xs font-black uppercase tracking-widest text-black/40">
                      Chart / equity curve
                    </p>
                    <div className="border-2 border-black bg-[#f7f0e6] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={proofImageUrl}
                        alt={`Proof of testing chart for ${bot.name}`}
                        className="w-full border-2 border-black object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm font-bold text-black/30">No proof of testing provided yet.</p>
              </div>
            )}
          </div>

        </div>
      </div>


    </main>
  );
}
