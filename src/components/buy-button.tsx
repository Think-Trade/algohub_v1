"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { getSupabaseBrowser, hasSupabaseBrowserConfig } from "@/lib/supabase-browser";
import { formatBotPrice } from "@/lib/bots";
import { formatIndicatorPrice } from "@/lib/indicators";

type BuyButtonProps = {
  productType: "bot" | "indicator";
  productSlug: string;
  priceAmount: number;
};

export function BuyButton({ productType, productSlug, priceAmount }: BuyButtonProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (!hasSupabaseBrowserConfig()) return;
    const supabase = getSupabaseBrowser();
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    
    return () => subscription.unsubscribe();
  }, []);

  const formattedPrice = productType === "bot" 
    ? formatBotPrice(priceAmount) 
    : formatIndicatorPrice(priceAmount);

  const redirectPath = `/${productType}s/${productSlug}`;

  if (!user) {
    return (
      <Link
        href={`/login?redirect=${encodeURIComponent(redirectPath)}`}
        className="inline-flex shrink-0 items-center gap-2 border-2 border-black bg-[#ffc900] px-6 py-4 text-lg font-black text-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000]"
      >
        Login to Buy — {formattedPrice}
        <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <form action="/api/checkout" method="POST" onSubmit={() => setIsPending(true)}>
      <input type="hidden" name="email" value={user.email} />
      <input type="hidden" name="fullName" value={user.user_metadata?.full_name || "Customer"} />
      <input type="hidden" name={productType === "bot" ? "botSlug" : "indicator"} value={productSlug} />
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex shrink-0 items-center gap-2 border-2 border-black bg-[#ffc900] px-6 py-4 text-lg font-black text-black shadow-[6px_6px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#000] disabled:cursor-wait disabled:opacity-70"
      >
        {isPending ? "Redirecting..." : `Buy now — ${formattedPrice}`}
        <ArrowRight className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}
