"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type ActionResult = {
  ok: boolean;
  message?: string;
  id?: string;
  imageUrl?: string | null;
  author?: string;
};

export async function createPost(formData: FormData): Promise<ActionResult> {
  const caption = String(formData.get("caption") ?? "").trim();
  const image = formData.get("image");
  if (caption.length > 2000) return { ok: false, message: "Nội dung quá dài (tối đa 2000 ký tự)." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Bạn cần đăng nhập để đăng bài." };

  let imageUrl: string | null = null;
  if (image instanceof File && image.size > 0) {
    if (image.size > 5 * 1024 * 1024) return { ok: false, message: "Ảnh tối đa 5MB." };
    const ext = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("community").upload(path, image, {
      contentType: image.type,
      upsert: false,
    });
    if (upErr) return { ok: false, message: `Không tải được ảnh: ${upErr.message}` };
    imageUrl = supabase.storage.from("community").getPublicUrl(path).data.publicUrl;
  }

  if (!caption && !imageUrl) return { ok: false, message: "Hãy viết gì đó hoặc thêm ảnh." };

  const { data, error } = await supabase
    .from("community_posts")
    .insert({ user_id: user.id, caption, image_url: imageUrl })
    .select("id, author_name")
    .single();
  if (error) return { ok: false, message: `Chưa đăng được bài: ${error.message}` };

  revalidatePath("/cong-dong");
  return { ok: true, id: data.id, imageUrl, author: data.author_name };
}

export async function toggleLike(postId: string, like: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Bạn cần đăng nhập." };

  if (like) {
    const { error } = await supabase.from("community_likes").insert({ post_id: postId, user_id: user.id });
    // Bỏ qua lỗi trùng (đã thích rồi)
    if (error && !/duplicate|unique/i.test(error.message)) return { ok: false, message: "Không thực hiện được." };
  } else {
    const { error } = await supabase.from("community_likes").delete().eq("post_id", postId).eq("user_id", user.id);
    if (error) return { ok: false, message: "Không thực hiện được." };
  }
  return { ok: true };
}

export async function addComment(postId: string, body: string): Promise<ActionResult> {
  const text = body.trim();
  if (!text) return { ok: false, message: "Bình luận trống." };
  if (text.length > 1000) return { ok: false, message: "Bình luận quá dài." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Bạn cần đăng nhập." };

  const { data, error } = await supabase
    .from("community_comments")
    .insert({ post_id: postId, user_id: user.id, body: text })
    .select("id, author_name")
    .single();
  if (error) return { ok: false, message: "Chưa gửi được bình luận." };
  return { ok: true, id: data.id, author: data.author_name };
}
