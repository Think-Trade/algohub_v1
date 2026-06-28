"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BadgeInfo,
  Bot,
  CircleCheck,
  CircleDot,
  FileCode2,
  Pencil,
  Plus,
  X,
} from "lucide-react";

import type { Bot as BotType } from "@/lib/bots";
import { DeleteBotButton } from "@/components/delete-bot-button";

function fmtPrice(cents: number) {
  return `$${(cents / 100).toFixed(0)}`;
}

function truncate(value: string, n = 20) {
  return value.length > n ? `${value.slice(0, n)}…` : value;
}

function EditModal({
  bot,
  onClose,
  onSaved,
}: {
  bot: BotType;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/bots/${bot.id}/update`, {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error === "missing" ? "Name, version and status are required." : "Update failed. Try again.");
          return;
        }
        onSaved();
      } catch {
        setError("Network error. Try again.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-2xl border-2 border-black bg-white shadow-[12px_12px_0_#000]">
        {/* Modal header */}
        <div className="flex items-center justify-between border-b-2 border-black bg-[#0d0d0d] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center border-2 border-white/20 bg-[#23a094]">
              <Pencil className="size-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white/40">Editing</p>
              <p className="font-black text-white">{bot.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center border-2 border-white/20 text-white/60 transition hover:border-white/60 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto">
          <div className="space-y-5 p-6">
            {error && (
              <div className="border-2 border-black bg-[#ff90e8] p-3 text-sm font-black shadow-[4px_4px_0_#000]">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-widest">Bot name *</span>
                <input
                  name="name"
                  required
                  defaultValue={bot.name}
                  className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-widest">Version *</span>
                <input
                  name="version"
                  required
                  defaultValue={bot.version}
                  className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-widest">Status *</span>
                <select
                  name="status"
                  defaultValue={bot.status}
                  className="w-full border-2 border-black bg-white px-4 py-3 font-bold outline-none focus:bg-[#fff7cf]"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-widest">Price (USD) *</span>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-black text-black/40">$</span>
                  <input
                    name="priceUsd"
                    type="number"
                    required
                    min="1"
                    step="1"
                    defaultValue={(bot.price_amount ?? 0) / 100}
                    className="w-full border-2 border-black bg-white py-3 pl-8 pr-4 font-bold outline-none focus:bg-[#fff7cf]"
                  />
                </div>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-widest">Description</span>
              <textarea
                name="description"
                rows={4}
                defaultValue={bot.description}
                className="w-full border-2 border-black bg-white px-4 py-3 font-semibold leading-7 outline-none focus:bg-[#fff7cf]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-widest">Proof of testing</span>
              <textarea
                name="proofNotes"
                rows={5}
                defaultValue={bot.proof_notes}
                className="w-full border-2 border-black bg-white px-4 py-3 font-mono text-sm font-semibold leading-7 outline-none focus:bg-[#fff7cf]"
              />
            </label>
          </div>

          {/* Modal footer */}
          <div className="flex gap-3 border-t-2 border-black bg-[#f7f0e6] px-6 py-4">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex flex-1 items-center justify-center gap-2 border-2 border-black bg-[#23a094] px-5 py-3 font-black text-white shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-black bg-white px-5 py-3 font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function BotTable({
  bots: initial,
  total = 0,
  currentPage = 1,
  pageSize = 10,
  searchTerm = "",
  statusFilter = "all",
  successMsg
}: {
  bots: BotType[];
  total?: number;
  currentPage?: number;
  pageSize?: number;
  searchTerm?: string;
  statusFilter?: string;
  successMsg?: string;
}) {
  const [editing, setEditing] = useState<BotType | null>(null);
  const router = useRouter();

  function handleSaved() {
    setEditing(null);
    router.refresh();
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const buildPageHref = (nextPage: number) => {
    const suffix = new URLSearchParams({ section: "bot", tab: "list" });
    if (searchTerm) suffix.set("q", searchTerm);
    if (statusFilter && statusFilter !== "all") suffix.set("status", statusFilter);
    if (nextPage > 1) suffix.set("page", String(nextPage));
    return `/admin?${suffix.toString()}`;
  };

  return (
    <>
      {successMsg && (
        <div className="border-2 border-black bg-[#23a094] p-4 font-black text-white shadow-[4px_4px_0_#000]">
          {successMsg}
        </div>
      )}

      {initial.length === 0 ? (
        <div className="border-2 border-black bg-white p-10 text-center shadow-[6px_6px_0_#000]">
          <Bot className="mx-auto mb-4 size-12 text-black/20" aria-hidden="true" />
          <p className="font-black text-black/40">No bots yet.</p>
          <Link
            href="/admin?section=bot&tab=new"
            className="mt-4 inline-flex items-center gap-2 border-2 border-black bg-[#23a094] px-5 py-3 font-black text-white shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add your first bot
          </Link>
        </div>
      ) : (
        <div className="border-2 border-black bg-white shadow-[8px_8px_0_#000]">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#0d0d0d] text-white">
                <tr>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">#</th>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Bot</th>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Status</th>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Price</th>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Proof</th>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">File</th>
                  <th className="px-4 py-3 text-xs font-black uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {initial.map((bot, index) => (
                  <tr key={bot.id} className="align-middle hover:bg-[#fff7cf]">
                    <td className="px-4 py-3 text-xs font-black text-black/30">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-black">{bot.name}</div>
                      <div className="mt-0.5 text-xs text-black/40">{bot.version}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 border-2 border-black px-2 py-0.5 text-xs font-black shadow-[2px_2px_0_#000] ${
                          bot.status === "active"
                            ? "bg-[#23a094] text-white"
                            : "bg-[#ffc900] text-black"
                        }`}
                      >
                        {bot.status === "active"
                          ? <CircleCheck className="size-3" aria-hidden="true" />
                          : <CircleDot className="size-3" aria-hidden="true" />}
                        {bot.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black">{fmtPrice(bot.price_amount)}</td>
                    <td className="px-4 py-3">
                      {bot.proof_notes || bot.proof_image_path ? (
                        <span className="inline-flex items-center gap-1 text-xs font-black text-[#23a094]">
                          <BadgeInfo className="size-3" aria-hidden="true" />
                          Yes
                        </span>
                      ) : (
                        <span className="text-xs text-black/30">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 font-mono text-xs text-black/40">
                        <FileCode2 className="size-3 shrink-0" aria-hidden="true" />
                        <span className="truncate max-w-30">{bot.file_path.split("/").pop()}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditing(bot)}
                          className="inline-flex items-center gap-1 border-2 border-black bg-[#ffc900] px-3 py-1.5 text-xs font-black shadow-[2px_2px_0_#000] transition hover:-translate-y-0.5"
                        >
                          <Pencil className="size-3" aria-hidden="true" />
                          Edit
                        </button>
                        <DeleteBotButton id={bot.id} name={bot.name} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black px-4 py-3">
            <p className="text-xs text-black/50">
              Showing {Math.min(total, (safePage - 1) * pageSize + 1)}–
              {Math.min(total, safePage * pageSize)} of {total}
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
            <Link
              href="/admin?section=bot&tab=new"
              className="ml-auto inline-flex items-center gap-2 border-2 border-black bg-[#23a094] px-4 py-2 text-xs font-black text-white shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
            >
              <Plus className="size-3" aria-hidden="true" />
              Add new bot
            </Link>
          </div>
        </div>
      )}

      {editing && (
        <EditModal
          bot={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
