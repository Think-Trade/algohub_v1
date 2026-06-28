"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Box, Download, FileCode2, Loader2, UserCircle2, ShoppingBag } from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { getSupabaseBrowser, hasSupabaseBrowserConfig } from "@/lib/supabase-browser";
import type { PurchaseRecord } from "@/lib/orders";

type Tab = "purchases" | "profile";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  useEffect(() => {
    if (!hasSupabaseBrowserConfig()) {
      setError("Supabase is not configured.");
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowser();
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login?redirect=/profile");
        return;
      }
      setUser(session.user);
      fetchPurchases(session.access_token);
    });
  }, [router]);

  const fetchPurchases = async (token: string) => {
    try {
      const res = await fetch("/api/profile/purchases", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error("Failed to load purchases");
      }

      const data = await res.json();
      setPurchases(data.purchases || []);
    } catch (err) {
      setError("Could not load your purchases. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowser();
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d] flex items-center justify-center">
        <Loader2 className="size-10 animate-spin text-black/50" />
      </main>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

  return (
    <main className="min-h-screen bg-[#f7f0e6] text-[#0d0d0d]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-black text-black/50 hover:text-black hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back home
          </Link>
          <h1 className="text-2xl font-black">My Account</h1>
        </div>

        {/* Tabs Navigation */}
        <div className="mb-8 flex flex-wrap gap-2 border-b-4 border-black pb-4">
          <button
            onClick={() => setActiveTab("profile")}
            className={`inline-flex items-center gap-2 border-2 border-black px-6 py-3 font-black transition hover:-translate-y-0.5 ${
              activeTab === "profile"
                ? "bg-[#ff90e8] text-black shadow-[4px_4px_0_#000]"
                : "bg-white text-black hover:bg-[#fff7cf]"
            }`}
          >
            <UserCircle2 className="size-5" />
            Profile Info
          </button>
          <button
            onClick={() => setActiveTab("purchases")}
            className={`inline-flex items-center gap-2 border-2 border-black px-6 py-3 font-black transition hover:-translate-y-0.5 ${
              activeTab === "purchases"
                ? "bg-[#23a094] text-white shadow-[4px_4px_0_#000]"
                : "bg-white text-black hover:bg-[#fff7cf]"
            }`}
          >
            <ShoppingBag className="size-5" />
            Purchases
          </button>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "profile" && (
            <div className="max-w-md mx-auto h-fit border-2 border-black bg-white shadow-[8px_8px_0_#000]">
              <div className="border-b-2 border-black bg-[#ff90e8] p-6 text-center">
                <div className="mx-auto mb-4 grid size-20 place-items-center border-2 border-black bg-white">
                  <UserCircle2 className="size-10 text-black" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-black">{user.user_metadata?.full_name || "Customer"}</h2>
                <p className="mt-1 text-sm font-bold text-black/70">{user.email}</p>
              </div>
              <div className="p-4">
                <button
                  onClick={handleSignOut}
                  className="w-full border-2 border-black bg-[#ffc900] px-4 py-3 text-sm font-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          {activeTab === "purchases" && (
            <div className="space-y-6">
              {error && (
                <div className="border-2 border-black bg-[#ff90e8] p-4 font-black shadow-[4px_4px_0_#000]">
                  {error}
                </div>
              )}

              {purchases.length === 0 && !error ? (
                <div className="border-2 border-black bg-white p-10 text-center shadow-[8px_8px_0_#000]">
                  <div className="mx-auto mb-4 grid size-16 place-items-center border-2 border-black bg-[#f7f0e6]">
                    <Box className="size-8 text-black/40" />
                  </div>
                  <h3 className="text-xl font-black">No purchases yet</h3>
                  <p className="mt-2 text-black/60 font-semibold mb-6">When you buy a bot or indicator, it will appear here.</p>
                  <Link
                    href="/bots"
                    className="inline-flex border-2 border-black bg-[#23a094] px-6 py-3 font-black text-white shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]"
                  >
                    Browse Store
                  </Link>
                </div>
              ) : (
                <div className="border-2 border-black bg-white shadow-[8px_8px_0_#000] overflow-x-auto">
                  <table className="min-w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-[#0d0d0d] text-white">
                      <tr>
                        <th className="px-5 py-4 font-black uppercase tracking-widest">Product</th>
                        <th className="px-5 py-4 font-black uppercase tracking-widest">Date</th>
                        <th className="px-5 py-4 font-black uppercase tracking-widest">License</th>
                        <th className="px-5 py-4 font-black uppercase tracking-widest">Status</th>
                        <th className="px-5 py-4 font-black uppercase tracking-widest text-right">Download</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-black">
                      {purchases.map((purchase) => (
                        <tr key={purchase.id} className="hover:bg-[#fff7cf] transition-colors">
                          <td className="px-5 py-4 font-black text-base">{purchase.product_slug}</td>
                          <td className="px-5 py-4 font-semibold">
                            {new Date(purchase.created_at).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-mono font-bold bg-[#f7f0e6] px-2 py-1 border-2 border-black/10 select-all">
                              {purchase.license_key}
                            </span>
                          </td>
                          <td className="px-5 py-4">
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
                          <td className="px-5 py-4 text-right">
                            {purchase.status === "paid" ? (
                              <a
                                href={`/api/download?token=${purchase.download_token}`}
                                className="inline-flex items-center justify-center gap-2 border-2 border-black bg-[#ff90e8] px-3 py-2 font-black shadow-[3px_3px_0_#000] transition hover:-translate-y-0.5"
                              >
                                <Download className="size-4" />
                                Get File
                              </a>
                            ) : (
                              <span className="text-black/30 font-bold">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
