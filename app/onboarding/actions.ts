"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { syncCrmContact } from "@/lib/supabase/crm";
import type { AuthState } from "@/app/auth/actions";

const MAX_AVATAR_SIZE = 3 * 1024 * 1024;
const ACCEPTED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function saveProfile(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const requestedReturnTo = String(formData.get("returnTo") ?? "/");
  const returnTo = requestedReturnTo.startsWith("/") && !requestedReturnTo.startsWith("//") ? requestedReturnTo : "/";
  const displayName = String(formData.get("displayName") ?? "").trim();
  const birthDate = String(formData.get("birthDate") ?? "");
  const rawPhone = String(formData.get("phone") ?? "").trim();
  const phone = rawPhone.replace(/[\s().-]/g, "");
  const avatar = formData.get("avatar");
  const interests = String(formData.get("interests") ?? "").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 12);

  if (!displayName || !birthDate) return { status: "error", message: "Tên hiển thị và ngày sinh là thông tin bắt buộc." };
  if (phone && !/^\+?[0-9]{8,15}$/.test(phone)) return { status: "error", message: "Số điện thoại chưa đúng định dạng." };
  if (avatar instanceof File && avatar.size > MAX_AVATAR_SIZE) return { status: "error", message: "Ảnh đại diện cần nhỏ hơn 3 MB." };
  if (avatar instanceof File && avatar.size > 0 && !ACCEPTED_AVATAR_TYPES.includes(avatar.type)) return { status: "error", message: "Chỉ nhận ảnh JPG, PNG hoặc WebP." };

  try {
    const supabase = await createClient();
    const { data, error: claimsError } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (claimsError || !userId) return { status: "error", message: "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại." };

    let avatarUrl: string | undefined;
    if (avatar instanceof File && avatar.size > 0) {
      const extension = avatar.type === "image/png" ? "png" : avatar.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/avatar.${extension}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, avatar, {
        cacheControl: "3600",
        contentType: avatar.type,
        upsert: true,
      });
      if (uploadError) return { status: "error", message: `Không thể tải ảnh lên: ${uploadError.message}` };
      avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    }

    const updates: Record<string, unknown> = {
      display_name: displayName,
      birth_date: birthDate,
      phone: phone || null,
      interests,
      updated_at: new Date().toISOString(),
    };
    if (avatarUrl) updates.avatar_url = avatarUrl;

    const { error } = await supabase.from("profiles").update(updates).eq("id", userId);
    if (error) return { status: "error", message: error.message };
    await syncCrmContact(supabase);
  } catch (error) {
    return { status: "error", message: error instanceof Error && error.message === "SUPABASE_NOT_CONFIGURED" ? "Supabase chưa được cấu hình." : "Chưa thể lưu hồ sơ. Thử lại sau." };
  }
  redirect(returnTo);
}
