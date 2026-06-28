"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, UserCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

import { navItems, product } from "@/lib/site";
import { getSupabaseBrowser, hasSupabaseBrowserConfig } from "@/lib/supabase-browser";
import type { User } from "@supabase/supabase-js";

export function SiteHeader() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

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

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-30 border-b-2 border-black bg-[#f7f0e6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-black">
          <Image src="/logo.png" alt="AlgoHub logo" width={64} height={64} className="size-16 object-contain" />
          <span className="text-xl">{product.name}</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="hover:underline">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link
              href="/profile"
              className="inline-flex items-center justify-center border-2 border-black bg-white px-4 py-2 shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
              title="Profile"
            >
              <UserCircle2 className="size-5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 border-2 border-black bg-white px-4 py-2 text-sm font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 border-2 border-black bg-[#ff90e8] px-4 py-2 text-sm font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
              >
                Register
              </Link>
            </>
          )}
          <Link
            href="/bots"
            className="inline-flex items-center gap-2 border-2 border-black bg-[#ffc900] px-4 py-2 text-sm font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
          >
            Browse <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
