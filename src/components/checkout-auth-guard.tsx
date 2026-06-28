"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { getSupabaseBrowser, hasSupabaseBrowserConfig } from "@/lib/supabase-browser";

type Props = {
  children: React.ReactNode;
  redirectPath: string;
};

export function CheckoutAuthGuard({ children, redirectPath }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (!hasSupabaseBrowserConfig()) {
      router.replace(`/register?redirect=${encodeURIComponent(redirectPath)}`);
      return;
    }

    getSupabaseBrowser().auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace(`/register?redirect=${encodeURIComponent(redirectPath)}`);
      }
    });
  }, [router, redirectPath]);

  return <>{children}</>;
}
