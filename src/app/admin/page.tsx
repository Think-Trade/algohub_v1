import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";
import {
  Activity,
  ArrowLeft,
  BadgeInfo,
  Bot,
  HardDriveUpload,
  Plus,
  Shield,
  Users,
} from "lucide-react";

import { ADMIN_SESSION_COOKIE, hasAdminCredentials, isValidAdminSession } from "@/lib/admin-auth";
import { getAdminPurchasePage, getAdminPurchaseSummary } from "@/lib/orders";
import { listBots } from "@/lib/bots";
import { listIndicators } from "@/lib/indicators";
import { BotTable } from "@/components/bot-table";
import { IndicatorTable } from "@/components/indicator-table";
import { product, setupWarnings } from "@/lib/site";
import { hasSupabaseConfig } from "@/lib/supabase-admin";

type AdminPageProps = {
  searchParams: Promise<{
    section?: string;
    tab?: string;
    success?: string;
    error?: string;
    q?: string;
    status?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 10;

function truncateValue(value: string, start = 8, end = 4) {
  if (value.length <= start + end + 3) return value;
  return `${value.slice(0, start)}...${value.slice(-end)}`;
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const hasAccess = isValidAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  const missingSupabase = !hasSupabaseConfig();
  const adminKeyConfigured = hasAdminCredentials();
  const activeSection = params.section === "users" ? "users" : params.section === "indicators" ? "indicators" : "bot";
  const activeTab = params.tab === "new" ? "new" : "list";
  const pageNumber = Number.parseInt(params.page ?? "1", 10);
  const currentPage = Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const searchTerm = params.q?.trim() ?? "";
  const statusFilter = params.status?.trim() ?? "all";

  const [summary, purchasesPage, rawBots, rawIndicators] = hasAccess && !missingSupabase
    ? await Promise.all([
        getAdminPurchaseSummary(),
        getAdminPurchasePage({
          query: searchTerm || undefined,
          status: statusFilter,
          page: currentPage,
          pageSize: PAGE_SIZE,
        }),
        listBots({ page: currentPage, pageSize: PAGE_SIZE }).catch(() => ({ bots: [], total: 0 })),
        listIndicators({ page: currentPage, pageSize: PAGE_SIZE }).catch(() => ({ indicators: [], total: 0 })),
      ])
    : [null, null, { bots: [], total: 0 }, { indicators: [], total: 0 }];


  const totalPages = purchasesPage ? Math.max(1, Math.ceil(purchasesPage.total / PAGE_SIZE)) : 1;
  const safePage = purchasesPage ? Math.min(currentPage, totalPages) : 1;

  const buildPageHref = (nextPage: number) => {
    const suffix = new URLSearchParams({ section: "users" });
    if (searchTerm) suffix.set("q", searchTerm);
    if (statusFilter && statusFilter !== "all") suffix.set("status", statusFilter);
    if (nextPage > 1) suffix.set("page", String(nextPage));
    return `/admin?${suffix.toString()}`;
  };

  const sidebarNav = [
    { key: "bot", label: "Bot Management", icon: Bot, href: "/admin?section=bot" },
    { key: "indicators", label: "Indicators", icon: Activity, href: "/admin?section=indicators" },
    { key: "users", label: "User Management", icon: Users, href: "/admin?section=users" },
  ];

  /* ── Login gate ── */
  if (!hasAccess) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f0e6] px-4 py-10 text-[#0d0d0d]">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 font-black hover:underline">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Link>
            <span className="border-2 border-black bg-[#23a094] px-3 py-1 text-sm font-black text-black shadow-[3px_3px_0_#000]">
              {product.name} admin
            </span>
          </div>

          <div className="border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000] sm:p-8">
            <div className="mb-6 flex items-center gap-4 border-b-2 border-black pb-5">
              <Image src="/logo.png" alt="AlgoHub logo" width={72} height={72} className="size-20 object-contain" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-black/40">Admin unlock</p>
                <h1 className="text-2xl font-black leading-tight">Sign in to manage deliveries</h1>
              </div>
            </div>

            {params.success === "authenticated" && (
              <div className="mb-5 border-2 border-black bg-[#23a094] p-4 font-black text-white shadow-[4px_4px_0_#000]">
                Admin access granted.
              </div>
            )}

            {params.error && (
              <div className="mb-5 border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">
                {params.error === "missing" && "Fill in both fields before logging in."}
                {params.error === "unauthorized" && "Admin key is invalid."}
                {params.error === "setup" && setupWarnings.supabase}
              </div>
            )}

            {(missingSupabase || !adminKeyConfigured) && (
              <div className="mb-5 grid gap-2 border-2 border-black bg-[#ffc900] p-4 font-bold shadow-[4px_4px_0_#000]">
                {missingSupabase && <p>{setupWarnings.supabase}</p>}
                {!adminKeyConfigured && <p>Add ADMIN_EMAIL and ADMIN_PASSWORD in your environment.</p>}
              </div>
            )}

            <form action="/api/admin/login" method="post" className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-widest">Admin email</span>
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={process.env.ADMIN_EMAIL ?? ""}
                  placeholder="admin@example.com"
                  className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-widest">Admin password</span>
                <input
                  name="password"
                  type="password"
                  required
                  defaultValue={process.env.ADMIN_PASSWORD ?? ""}
                  placeholder="••••••••"
                  className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
                />
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 border-2 border-black bg-[#23a094] px-5 py-4 text-lg font-black text-white shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
              >
                Unlock dashboard
                <Shield className="size-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  /* ── Authenticated ── */
  return (
    <div className="flex min-h-screen bg-[#f7f0e6] text-[#0d0d0d]">

      {/* Sidebar */}
      <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col border-r-2 border-black bg-[#0d0d0d] text-white">
        <div className="border-b-2 border-white/10 p-5">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="AlgoHub logo" width={56} height={56} className="size-14 object-contain" />
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white/40">Admin</p>
              <p className="text-sm font-black leading-none">{product.name}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {sidebarNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 border-2 px-3 py-3 text-sm font-black transition hover:-translate-y-0.5 ${
                  isActive
                    ? "border-black bg-[#ffc900] text-black shadow-[4px_4px_0_#fff]"
                    : "border-transparent text-white/50 hover:border-white/20 hover:text-white"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t-2 border-white/10 p-3">
          <form action="/api/admin/logout" method="post">
            <button
              type="submit"
              className="w-full border-2 border-white/20 px-3 py-2 text-left text-xs font-black text-white/50 transition hover:border-white/40 hover:text-white"
            >
              Sign out
            </button>
          </form>
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-xs font-black text-white/30 transition hover:text-white/60"
          >
            <ArrowLeft className="size-3" aria-hidden="true" />
            Back to storefront
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="space-y-6 p-6 lg:p-8">

          {/* ═══════════════════════════════════
              BOT MANAGEMENT
          ═══════════════════════════════════ */}
          {activeSection === "bot" && (
            <section className="space-y-6">
              {/* Header */}
              <div className="border-b-2 border-black pb-4">
                <p className="text-xs font-black uppercase tracking-widest text-black/40">Section 01</p>
                <h1 className="text-3xl font-black leading-none">Bot Management</h1>
              </div>

              {/* Tab bar */}
              <div className="flex gap-1 border-2 border-black bg-white p-1 shadow-[4px_4px_0_#000]" style={{ width: "fit-content" }}>
                {[
                  { key: "list", label: "Bot List", icon: Bot, href: "/admin?section=bot&tab=list" },
                  { key: "new", label: "Add New Bot", icon: Plus, href: "/admin?section=bot&tab=new" },
                ].map((t) => {
                  const Icon = t.icon;
                  const isActive = activeTab === t.key;
                  return (
                    <Link
                      key={t.key}
                      href={t.href}
                      className={`inline-flex items-center gap-2 border-2 px-4 py-2 text-sm font-black transition hover:-translate-y-0.5 ${
                        isActive
                          ? "border-black bg-[#0d0d0d] text-white shadow-[3px_3px_0_#000]"
                          : "border-transparent text-black/40 hover:text-black"
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {t.label}
                    </Link>
                  );
                })}
              </div>

              {/* ── TAB: Bot List ── */}
              {activeTab === "list" && (
                <div className="space-y-4">
                  {params.error === "delete" && (
                    <div className="border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">
                      Delete failed. Try again.
                    </div>
                  )}
                  <BotTable
                    bots={rawBots.bots}
                    total={rawBots.total}
                    currentPage={currentPage}
                    pageSize={PAGE_SIZE}
                    searchTerm={searchTerm}
                    statusFilter={statusFilter}
                    successMsg={
                      params.success === "created" ? "Bot added successfully." :
                      params.success === "deleted" ? "Bot deleted." :
                      undefined
                    }
                  />
                </div>
              )}

              {/* ── TAB: Add New Bot ── */}
              {activeTab === "new" && (
                <div>
                  <div className="border-2 border-black bg-white p-8 shadow-[8px_8px_0_#000]">
                    <div className="mb-8 border-b-2 border-black pb-5">
                      <p className="text-xs font-black uppercase tracking-widest text-black/40">New entry</p>
                      <h2 className="text-3xl font-black leading-none">Add a Bot</h2>
                    </div>

                    {params.error === "missing" && (
                      <div className="mb-6 border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">
                        Name and bot file are required.
                      </div>
                    )}
                    {params.error === "upload" && (
                      <div className="mb-6 border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">
                        File upload failed. Try again.
                      </div>
                    )}
                    {params.error === "setup" && (
                      <div className="mb-6 border-2 border-black bg-[#ffc900] p-4 font-bold shadow-[4px_4px_0_#000]">
                        {setupWarnings.supabase}
                      </div>
                    )}

                    <form action="/api/admin/bots" method="post" encType="multipart/form-data" className="space-y-6">
                      <div className="grid gap-6 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-2 block text-xs font-black uppercase tracking-widest">Bot name *</span>
                          <input
                            name="name"
                            type="text"
                            required
                            placeholder="AlgoHub"
                            className="w-full border-2 border-black bg-white px-4 py-4 text-lg font-bold outline-none focus:bg-[#fff7cf]"
                          />
                        </label>
                        <label className="block">
                          <span className="mb-2 block text-xs font-black uppercase tracking-widest">Version</span>
                          <input
                            name="version"
                            type="text"
                            defaultValue="v1.0"
                            placeholder="v1.0"
                            className="w-full border-2 border-black bg-white px-4 py-4 text-lg font-bold outline-none focus:bg-[#fff7cf]"
                          />
                        </label>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-2 block text-xs font-black uppercase tracking-widest">Price (USD) *</span>
                          <div className="relative">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-black/40">$</span>
                            <input
                              name="priceUsd"
                              type="number"
                              required
                              min="1"
                              step="1"
                              defaultValue="149"
                              placeholder="149"
                              className="w-full border-2 border-black bg-white py-4 pl-8 pr-4 text-lg font-bold outline-none focus:bg-[#fff7cf]"
                            />
                          </div>
                        </label>
                      </div>

                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-widest">Description</span>
                        <textarea
                          name="description"
                          rows={6}
                          placeholder="Describe what this bot does, its strategy, risk settings, and recommended pairs..."
                          className="w-full border-2 border-black bg-white px-4 py-4 text-base font-semibold leading-7 outline-none focus:bg-[#fff7cf]"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-widest">
                          Bot file (.ex5 / .zip) *
                        </span>
                        <input
                          name="botFile"
                          type="file"
                          accept=".ex5,.mq5,.zip,application/octet-stream"
                          required
                          className="w-full border-2 border-black bg-white px-4 py-4 font-bold outline-none file:mr-4 file:border-2 file:border-black file:bg-[#ff90e8] file:px-4 file:py-2 file:font-black"
                        />
                      </label>

                      <div className="space-y-4 border-2 border-black p-5">
                        <p className="text-xs font-black uppercase tracking-widest text-black/40">Proof of testing</p>

                        <label className="block">
                          <span className="mb-2 block text-xs font-bold text-black/60">Notes (backtest stats, results)</span>
                          <textarea
                            name="proofNotes"
                            rows={7}
                            placeholder={`Backtest period: Jan 2023 – Dec 2023\nPair: EURUSD, H1\nProfit factor: 1.84\nWin rate: 61%\nMax drawdown: 8.3%\nNet profit: +$4,210 on $10,000 account`}
                            className="w-full border-2 border-black bg-white px-4 py-4 font-mono text-sm font-semibold leading-7 outline-none focus:bg-[#fff7cf]"
                          />
                        </label>

                        <label className="block">
                          <span className="mb-2 block text-xs font-bold text-black/60">Proof image (chart screenshot, equity curve)</span>
                          <input
                            name="proofImage"
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="w-full border-2 border-black bg-white px-4 py-4 font-bold outline-none file:mr-4 file:border-2 file:border-black file:bg-[#ffc900] file:px-4 file:py-2 file:font-black"
                          />
                        </label>
                      </div>

                      <div className="flex gap-4 pt-2">
                        <button
                          type="submit"
                          className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-black bg-[#23a094] px-6 py-5 text-lg font-black text-white shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
                        >
                          Save & Upload Bot
                          <HardDriveUpload className="size-5" aria-hidden="true" />
                        </button>
                        <Link
                          href="/admin?section=bot&tab=list"
                          className="inline-flex items-center justify-center border-2 border-black bg-white px-6 py-5 font-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5"
                        >
                          Cancel
                        </Link>
                      </div>
                    </form>
                  </div>

                </div>
              )}
            </section>
          )}

          {/* ═══════════════════════════════════
              INDICATOR MANAGEMENT
          ═══════════════════════════════════ */}
          {activeSection === "indicators" && (
            <section className="space-y-6">
              <div className="border-b-2 border-black pb-4">
                <p className="text-xs font-black uppercase tracking-widest text-black/40">Section 02</p>
                <h1 className="text-3xl font-black leading-none">Indicator Management</h1>
              </div>

              {/* Tab bar */}
              <div className="flex gap-1 border-2 border-black bg-white p-1 shadow-[4px_4px_0_#000]" style={{ width: "fit-content" }}>
                {[
                  { key: "list", label: "Indicator List", icon: Activity, href: "/admin?section=indicators&tab=list" },
                  { key: "new", label: "Add New Indicator", icon: Plus, href: "/admin?section=indicators&tab=new" },
                ].map((t) => {
                  const Icon = t.icon;
                  const isActive = activeTab === t.key;
                  return (
                    <a key={t.key} href={t.href} className={`inline-flex items-center gap-2 border-2 px-4 py-2 text-sm font-black transition hover:-translate-y-0.5 ${isActive ? "border-black bg-[#0d0d0d] text-white shadow-[3px_3px_0_#000]" : "border-transparent text-black/40 hover:text-black"}`}>
                      <Icon className="size-4" aria-hidden="true" />
                      {t.label}
                    </a>
                  );
                })}
              </div>

              {/* ── List tab ── */}
              {activeTab === "list" && (
                <div className="space-y-4">
                  {params.error === "delete" && (
                    <div className="border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">Delete failed. Try again.</div>
                  )}
                  <IndicatorTable
                    indicators={rawIndicators.indicators}
                    total={rawIndicators.total}
                    currentPage={currentPage}
                    pageSize={PAGE_SIZE}
                    searchTerm={searchTerm}
                    statusFilter={statusFilter}
                    successMsg={
                      params.success === "created" ? "Indicator added successfully." :
                      params.success === "deleted" ? "Indicator deleted." :
                      undefined
                    }
                  />
                </div>
              )}

              {/* ── Add new tab ── */}
              {activeTab === "new" && (
                <div className="border-2 border-black bg-white p-8 shadow-[8px_8px_0_#000]">
                  <div className="mb-8 border-b-2 border-black pb-5">
                    <p className="text-xs font-black uppercase tracking-widest text-black/40">New entry</p>
                    <h2 className="text-3xl font-black leading-none">Add an Indicator</h2>
                  </div>

                  {params.error === "missing" && (
                    <div className="mb-6 border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">Name and indicator file are required.</div>
                  )}
                  {params.error === "upload" && (
                    <div className="mb-6 border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">File upload failed. Try again.</div>
                  )}

                  <form action="/api/admin/indicators" method="post" encType="multipart/form-data" className="space-y-6">
                    <div className="grid gap-6 sm:grid-cols-3">
                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-widest">Indicator name *</span>
                        <input name="name" type="text" required placeholder="TrendPulse" className="w-full border-2 border-black bg-white px-4 py-4 text-lg font-bold outline-none focus:bg-[#fff7cf]" />
                      </label>
                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-widest">Version</span>
                        <input name="version" type="text" defaultValue="v1.0" className="w-full border-2 border-black bg-white px-4 py-4 text-lg font-bold outline-none focus:bg-[#fff7cf]" />
                      </label>
                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-widest">Price (USD — 0 for free)</span>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-black/40">$</span>
                          <input name="priceUsd" type="number" required min="0" step="1" defaultValue="0" className="w-full border-2 border-black bg-white py-4 pl-8 pr-4 text-lg font-bold outline-none focus:bg-[#fff7cf]" />
                        </div>
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-widest">Description</span>
                      <textarea name="description" rows={5} placeholder="Describe what this indicator does, signals it provides, recommended pairs and timeframes..." className="w-full border-2 border-black bg-white px-4 py-4 text-base font-semibold leading-7 outline-none focus:bg-[#fff7cf]" />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-widest">Indicator file (.ex5 / .zip) *</span>
                      <input name="indicatorFile" type="file" accept=".ex5,.mq5,.zip,application/octet-stream" required className="w-full border-2 border-black bg-white px-4 py-4 font-bold outline-none file:mr-4 file:border-2 file:border-black file:bg-[#ff90e8] file:px-4 file:py-2 file:font-black" />
                    </label>

                    <div className="space-y-4 border-2 border-black p-5">
                      <p className="text-xs font-black uppercase tracking-widest text-black/40">Proof of testing</p>
                      <label className="block">
                        <span className="mb-2 block text-xs font-bold text-black/60">Notes (test results, signals accuracy)</span>
                        <textarea name="proofNotes" rows={6} placeholder={"Test period: Jan 2023 – Dec 2023\nPair: EURUSD, H1\nSignal accuracy: 72%\nFalse signals: 28%"} className="w-full border-2 border-black bg-white px-4 py-4 font-mono text-sm font-semibold leading-7 outline-none focus:bg-[#fff7cf]" />
                      </label>
                      <label className="block">
                        <span className="mb-2 block text-xs font-bold text-black/60">Proof image (chart screenshot)</span>
                        <input name="proofImage" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="w-full border-2 border-black bg-white px-4 py-4 font-bold outline-none file:mr-4 file:border-2 file:border-black file:bg-[#ffc900] file:px-4 file:py-2 file:font-black" />
                      </label>
                    </div>

                    <div className="flex gap-4 pt-2">
                      <button type="submit" className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-black bg-[#23a094] px-6 py-5 text-lg font-black text-white shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]">
                        Save & Upload Indicator
                        <HardDriveUpload className="size-5" aria-hidden="true" />
                      </button>
                      <a href="/admin?section=indicators&tab=list" className="inline-flex items-center justify-center border-2 border-black bg-white px-6 py-5 font-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5">
                        Cancel
                      </a>
                    </div>
                  </form>
                </div>
              )}
            </section>
          )}

          {/* ═══════════════════════════════════
              USER MANAGEMENT
          ═══════════════════════════════════ */}
          {activeSection === "users" && (
            <section className="space-y-6">
              <div className="border-b-2 border-black pb-4">
                <p className="text-xs font-black uppercase tracking-widest text-black/40">Section 02</p>
                <h1 className="text-3xl font-black leading-none">User Management</h1>
              </div>

              {/* Stats */}
              {summary ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: "Total orders", value: summary.totalOrders, border: "border-black" },
                    { label: "Paid", value: summary.paidOrders, border: "border-[#23a094]" },
                    { label: "Pending", value: summary.pendingOrders, border: "border-[#ffc900]" },
                    { label: "Unique users", value: summary.uniqueCustomers, border: "border-[#ff90e8]" },
                  ].map((stat) => (
                    <div key={stat.label} className={`border-2 ${stat.border} bg-white p-5 shadow-[6px_6px_0_#000]`}>
                      <p className="text-xs font-black uppercase tracking-widest text-black/40">{stat.label}</p>
                      <p className="mt-2 text-4xl font-black">{stat.value}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border-2 border-black bg-white p-5 font-bold text-black/40 shadow-[6px_6px_0_#000]">
                  Order stats unavailable — check your configuration.
                </div>
              )}

              {/* Buyer table */}
              {purchasesPage ? (
                <div className="border-2 border-black bg-white shadow-[8px_8px_0_#000]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black p-4">
                    <div className="flex items-center gap-2">
                      <BadgeInfo className="size-4" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-black">Buyer list</p>
                        {summary && (
                          <p className="text-xs text-black/40">
                            Latest order: {formatDateTime(summary.latestOrderAt)}
                          </p>
                        )}
                      </div>
                    </div>
                    <form method="get" className="flex flex-wrap gap-2">
                      <input type="hidden" name="section" value="users" />
                      <input
                        name="q"
                        defaultValue={searchTerm}
                        placeholder="Search buyer email"
                        className="min-w-0 border-2 border-black px-3 py-2 text-xs font-bold outline-none focus:bg-[#fff7cf]"
                      />
                      <select
                        name="status"
                        defaultValue={statusFilter}
                        className="border-2 border-black px-3 py-2 text-xs font-bold outline-none"
                      >
                        <option value="all">All statuses</option>
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                      </select>
                      <button
                        type="submit"
                        className="border-2 border-black bg-[#ff90e8] px-4 py-2 text-xs font-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
                      >
                        Filter
                      </button>
                    </form>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-[#0d0d0d] text-white">
                        <tr>
                          <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">User</th>
                          <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Status</th>
                          <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">License</th>
                          <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Created</th>
                          <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {purchasesPage.purchases.length > 0 ? (
                          purchasesPage.purchases.map((purchase) => (
                            <tr key={purchase.id} className="align-top hover:bg-[#fff7cf]">
                              <td className="px-4 py-3">
                                <div className="text-sm font-black">{purchase.email}</div>
                                </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex border-2 border-black px-3 py-1 text-xs font-black uppercase shadow-[3px_3px_0_#000] ${
                                    purchase.status === "paid"
                                      ? "bg-[#23a094] text-white"
                                      : "bg-[#ffc900] text-black"
                                  }`}
                                >
                                  {purchase.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono text-xs">
                                <div className="font-black">{purchase.license_key}</div>
                                <div className="mt-0.5 break-all text-black/40">
                                  Token {truncateValue(purchase.download_token, 10, 6)}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs text-black/60">
                                {formatDateTime(purchase.created_at)}
                              </td>
                              <td className="px-4 py-3">
                                {purchase.status === "paid" ? (
                                  <Link
                                    href={`/api/download?token=${purchase.download_token}`}
                                    className="inline-flex border-2 border-black bg-[#ff90e8] px-3 py-2 text-xs font-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
                                  >
                                    Open download
                                  </Link>
                                ) : (
                                  <span className="text-xs text-black/30">Awaiting payment</span>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-sm font-bold text-black/30">
                              No purchases found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black px-4 py-3">
                    <p className="text-xs text-black/50">
                      Showing {Math.min(purchasesPage.total, (safePage - 1) * PAGE_SIZE + 1)}–
                      {Math.min(purchasesPage.total, safePage * PAGE_SIZE)} of {purchasesPage.total}
                    </p>
                    <div className="flex items-center gap-2">
                      <Link
                        href={buildPageHref(Math.max(1, safePage - 1))}
                        aria-disabled={safePage <= 1}
                        className={`border-2 border-black px-3 py-2 text-xs font-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5 ${
                          safePage <= 1 ? "pointer-events-none bg-black/10 text-black/30" : "bg-white"
                        }`}
                      >
                        Previous
                      </Link>
                      <span className="text-xs font-bold text-black/50">{safePage} / {totalPages}</span>
                      <Link
                        href={buildPageHref(Math.min(totalPages, safePage + 1))}
                        aria-disabled={safePage >= totalPages}
                        className={`border-2 border-black px-3 py-2 text-xs font-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5 ${
                          safePage >= totalPages ? "pointer-events-none bg-black/10 text-black/30" : "bg-white"
                        }`}
                      >
                        Next
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-black bg-white p-5 font-bold text-black/40 shadow-[6px_6px_0_#000]">
                  Buyer records unavailable — check your configuration.
                </div>
              )}
            </section>
          )}

        </div>
      </main>
    </div>
  );
}
