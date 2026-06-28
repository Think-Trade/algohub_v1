import { listBots } from "@/lib/bots";
import { HomeClient } from "@/components/home-client";
import { hasSupabaseConfig } from "@/lib/supabase-admin";

export const revalidate = 60;

export default async function HomePage() {
  const rawBots = hasSupabaseConfig()
    ? await listBots({ page: 1, pageSize: 10, status: "active" }).catch(() => ({ bots: [], total: 0 }))
    : { bots: [], total: 0 };

  return <HomeClient topBots={rawBots.bots} />;
}
