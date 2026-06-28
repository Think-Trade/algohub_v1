import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getPurchasesByEmail } from "@/lib/orders";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing authorization header" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");
  const supabase = getSupabaseAdmin();
  
  // Verify the JWT token and get the user
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user || !user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Fetch purchases for this verified email using the admin client (bypasses RLS)
    const purchases = await getPurchasesByEmail(user.email);
    return NextResponse.json({ purchases });
  } catch (err) {
    console.error("Failed to fetch purchases", err);
    return NextResponse.json({ error: "Failed to fetch purchases" }, { status: 500 });
  }
}
