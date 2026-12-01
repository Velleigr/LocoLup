"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { syncCrmContact } from "@/lib/supabase/crm";

export type AuthState = { status: "idle" | "error" | "success"; message: string };

function configurationMessage(error: unknown) {
  return error instanceof Error && error.message === "SUPABASE_NOT_CONFIGURED"
    ? "Supabase chưa được cấu hình. Hãy điền .env.local rồi chạy lại."
    : "Không thể kết nối hệ thống đăng nhập. Thử lại sau một chút.";
}

export async function authenticate(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const intent = String(formData.get("intent") ?? "signin");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "").trim();

  if (!email || !password) return { status: "error", message: "Nhập đủ email và mật khẩu để tiếp tục." };
  if (password.length < 8) return { status: "error", message: "Mật khẩu cần ít nhất 8 ký tự." };
  if (intent === "signup" && !displayName) return { status: "error", message: "Nhập tên hiển thị cho hồ sơ mới." };

  try {
    const supabase = await createClient();
    if (intent === "signup") {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName }, emailRedirectTo: `${siteUrl}/auth/callback?next=/account` },
      });
      if (error) return { status: "error", message: error.message };
      if (data.session) await syncCrmContact(supabase, true);
      return { status: "success", message: "Kiểm tra email để xác nhận tài khoản, rồi tiếp tục hoàn thiện hồ sơ." };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { status: "error", message: "Email hoặc mật khẩu chưa đúng." };
    await syncCrmContact(supabase, true);
  } catch (error) {
    return { status: "error", message: configurationMessage(error) };
  }
  redirect("/account");
}

export async function signInWithGoogle(_previous: AuthState): Promise<AuthState> {
  void _previous;
  let redirectUrl = "";
  try {
    const supabase = await createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${siteUrl}/auth/callback?next=/account` } });
    if (error) return { status: "error", message: `Google chưa thể đăng nhập: ${error.message}` };
    if (!data.url) return { status: "error", message: "Google không trả về đường dẫn đăng nhập. Kiểm tra lại provider trong Supabase." };
    redirectUrl = data.url;
  } catch (error) {
    return { status: "error", message: configurationMessage(error) };
  }
  redirect(redirectUrl);
}
