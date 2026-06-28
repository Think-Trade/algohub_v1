import Link from "next/link";
import { ArrowRight, Bot, CircleCheck, FileCode2, Download } from "lucide-react";

import { listBots, formatBotPrice } from "@/lib/bots";
import { product } from "@/lib/site";
import { hasSupabaseConfig } from "@/lib/supabase-admin";
import { StoreFilters } from "@/components/store-filters";

export const revalidate = 60;

type Props = {
  searchParams: Promise<{ page?: string; search?: string; sort?: string }>;
};

export default async function BotsPage({ searchParams }: Props) {
  const params = await searchParams;
  const pageNumber = Number.parseInt(params.page ?? "1", 10);
  const currentPage = Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const search = typeof params.search === "string" ? params.search : undefined;
  const sortBy = typeof params.sort === "string" ? params.sort : undefined;
  const PAGE_SIZE = 12;

  const rawBots = hasSupabaseConfig()
    ? await listBots({ page: currentPage, pageSize: PAGE_SIZE, status: "active", search, sortBy }).catch(() => ({ bots: [], total: 0 }))
    : { bots: [], total: 0 };

  const activeBots = rawBots.bots;
  const total = rawBots.total;
  
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const buildPageHref = (nextPage: number) => {
    return `/bots?page=${nextPage}`;
  };

  return (
    <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d]">

      <div className="mx-auto w-full max-w-[96%] px-4 py-12 sm:px-6 lg:px-8">

        {/* Page heading */}
        <div className="mb-10">
          <p className="mb-1 text-xs font-black uppercase tracking-widest text-black/40">Available products</p>
          <h1 className="text-5xl font-black leading-none sm:text-6xl">Our Bots</h1>
          <p className="mt-4 max-w-2xl text-lg font-semibold leading-7 text-black/60">
            Compiled MQL5 Expert Advisors delivered privately after purchase.
            Click any bot to see the full details and proof of testing.
          </p>
        </div>
        
        <StoreFilters />

        {/* Card grid */}
        {activeBots.length === 0 ? (
          <div className="border-2 border-black bg-white p-16 text-center shadow-[8px_8px_0_#000]">
            <Bot className="mx-auto mb-4 size-14 text-black/20" aria-hidden="true" />
            <p className="text-xl font-black text-black/30">No bots available yet.</p>
            <p className="mt-2 font-semibold text-black/40">Check back soon.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeBots.map((bot, index) => (
              <Link
                key={bot.id}
                href={`/bots/${bot.slug}`}
                className="group flex flex-col border-2 border-black bg-white shadow-[6px_6px_0_#000] transition hover:-translate-y-1 hover:shadow-[10px_10px_0_#000]"
              >
                {/* Card accent bar */}
                <div className="border-b-2 border-black bg-[#23a094] px-5 py-4">
                  <div className="flex items-center justify-end">
                    <span className="inline-flex items-center gap-1 border-2 border-black bg-white px-2 py-0.5 text-xs font-black">
                      <CircleCheck className="size-3 text-[#23a094]" aria-hidden="true" />
                      Active
                    </span>
                  </div>
                  <div className="mt-3 grid size-12 place-items-center border-2 border-black bg-white">
                    <Bot className="size-6 text-[#23a094]" aria-hidden="true" />
                  </div>
                </div>

                {/* Card body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <h2 className="text-xl font-black leading-tight">{bot.name}</h2>
                    <span className="shrink-0 border-2 border-black bg-[#f7f0e6] px-2 py-0.5 text-xs font-black">
                      {bot.version}
                    </span>
                  </div>

                  <p className="mb-4 line-clamp-3 flex-1 text-sm font-semibold leading-7 text-black/60">
                    {bot.description || "No description provided."}
                  </p>

                  <div className="mb-5 flex items-center gap-4 text-xs text-black/40">
                    <div className="flex items-center gap-1">
                      <FileCode2 className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate font-mono max-w-[120px]">{bot.file_path}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Download className="size-3 shrink-0" aria-hidden="true" />
                      <span className="font-bold">{bot.downloads_count || 0}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t-2 border-black pt-4">
                    <span className="text-lg font-black">
                      {formatBotPrice(bot.price_amount)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-black group-hover:underline">
                      View details
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {activeBots.length > 0 && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href={buildPageHref(Math.max(1, safePage - 1))}
              aria-disabled={safePage <= 1}
              className={`border-2 border-black px-4 py-2 font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 ${
                safePage <= 1 ? "pointer-events-none bg-black/10 text-black/30 shadow-none" : "bg-white text-black"
              }`}
            >
              Previous
            </Link>
            <span className="font-bold text-black/60">
              Page {safePage} of {totalPages}
            </span>
            <Link
              href={buildPageHref(Math.min(totalPages, safePage + 1))}
              aria-disabled={safePage >= totalPages}
              className={`border-2 border-black px-4 py-2 font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 ${
                safePage >= totalPages ? "pointer-events-none bg-black/10 text-black/30 shadow-none" : "bg-white text-black"
              }`}
            >
              Next
            </Link>
          </div>
        )}

        {/* Bottom CTA */}
        {activeBots.length > 0 && (
          <div className="mt-12 border-2 border-black bg-[#23a094] p-8 text-center shadow-[8px_8px_0_#000]">
            <p className="mb-2 text-xs font-black uppercase tracking-widest text-white/70">
              Ready to automate?
            </p>
            <p className="mb-6 text-2xl font-black text-white">
              Get started with {product.name} today.
            </p>
            <Link
              href="/bots"
              className="inline-flex items-center gap-2 border-2 border-black bg-[#ffc900] px-8 py-4 text-lg font-black text-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
            >
              Browse all bots
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>


    </main>
  );
}
