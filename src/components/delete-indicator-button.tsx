"use client";

import { Trash2 } from "lucide-react";

export function DeleteIndicatorButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={`/api/admin/indicators/${id}/delete`}
      method="post"
      onSubmit={(e) => {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) e.preventDefault();
      }}
    >
      <button
        type="submit"
        className="inline-flex items-center gap-1 border-2 border-black bg-[#ff90e8] px-3 py-1.5 text-xs font-black shadow-[2px_2px_0_#000] transition hover:-translate-y-0.5"
      >
        <Trash2 className="size-3" aria-hidden="true" />
        Delete
      </button>
    </form>
  );
}
