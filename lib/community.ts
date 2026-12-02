import "server-only";
import { createClient } from "@/lib/supabase/server";

export type FeedComment = { id: string; author: string; text: string };

export type FeedPost = {
  id: string;
  author: string;
  caption: string;
  image: string | null;
  timeAgo: string;
  likes: number;
  likedByMe: boolean;
  comments: FeedComment[];
};

export type CommunityFeedData = {
  posts: FeedPost[];
  signedIn: boolean;
  me: string;
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric", year: "numeric" });
}

export async function getCommunityFeed(): Promise<CommunityFeedData> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let me = "Bạn";
    if (user) {
      const { data: profile } = await supabase
        .from("profiles").select("display_name").eq("id", user.id).maybeSingle();
      me = profile?.display_name?.trim() || user.email?.split("@")[0] || "Bạn";
    }

    const { data: posts } = await supabase
      .from("community_posts")
      .select("id, author_name, caption, image_url, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    const list = posts ?? [];
    if (list.length === 0) return { posts: [], signedIn: Boolean(user), me };

    const ids = list.map((p) => p.id);
    const [{ data: comments }, { data: likes }, myLikesRes] = await Promise.all([
      supabase.from("community_comments")
        .select("id, post_id, author_name, body, created_at")
        .in("post_id", ids).order("created_at", { ascending: true }),
      supabase.from("community_likes").select("post_id").in("post_id", ids),
      user
        ? supabase.from("community_likes").select("post_id").eq("user_id", user.id).in("post_id", ids)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
    ]);

    const likeCount = new Map<string, number>();
    (likes ?? []).forEach((l) => likeCount.set(l.post_id, (likeCount.get(l.post_id) ?? 0) + 1));
    const myLikes = new Set((myLikesRes.data ?? []).map((l) => l.post_id));
    const byPost = new Map<string, FeedComment[]>();
    (comments ?? []).forEach((c) => {
      const arr = byPost.get(c.post_id) ?? [];
      arr.push({ id: c.id, author: c.author_name, text: c.body });
      byPost.set(c.post_id, arr);
    });

    return {
      signedIn: Boolean(user),
      me,
      posts: list.map((p) => ({
        id: p.id,
        author: p.author_name,
        caption: p.caption,
        image: p.image_url,
        timeAgo: timeAgo(p.created_at),
        likes: likeCount.get(p.id) ?? 0,
        likedByMe: myLikes.has(p.id),
        comments: byPost.get(p.id) ?? [],
      })),
    };
  } catch {
    return { posts: [], signedIn: false, me: "Bạn" };
  }
}
