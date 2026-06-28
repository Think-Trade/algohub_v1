"use client";

import { Trash2 } from "lucide-react";

export function DeleteBotButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={`/api/admin/bots/${id}/delete`}
      method="post"
      onSubmit={(e) => {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="inline-flex items-center gap-2 border-2 border-black bg-[#ff90e8] px-3 py-2 text-xs font-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
      >
        <Trash2 className="size-3" aria-hidden="true" />
        Delete
      </button>
    </form>
  );
}
