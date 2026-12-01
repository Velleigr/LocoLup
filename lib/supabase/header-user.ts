import "server-only";

import type { HeaderUser } from "@/types/header-user";
import { createClient } from "./server";

export async function getHeaderUser(): Promise<HeaderUser | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;

  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    const metadata = user.user_metadata ?? {};
    return {
      displayName: profile?.display_name || metadata.display_name || metadata.full_name || metadata.name || user.email?.split("@")[0] || "Tài khoản",
      avatarUrl: profile?.avatar_url || metadata.avatar_url || metadata.picture || null,
    };
  } catch {
    return null;
  }
}
