import "server-only";
import { createClient } from "./server";

export type ChatAccess = "anon" | "normal" | "premium";

/**
 * Xác định quyền dùng chat:
 * - "anon": chưa đăng nhập
 * - "normal": đã đăng nhập nhưng chưa Premium
 * - "premium": đã đăng nhập và là Premium
 */
export async function getChatAccess(): Promise<ChatAccess> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    return "anon";
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return "anon";

    const { data } = await supabase
      .from("memberships")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();

    return data?.status === "premium" ? "premium" : "normal";
  } catch {
    return "anon";
  }
}
