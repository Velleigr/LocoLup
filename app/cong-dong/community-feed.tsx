"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRef, useState } from "react";
import type { CommunityFeedData, FeedPost } from "@/lib/community";
import { createPost, toggleLike, addComment } from "./actions";

function initial(name: string) {
  return name.trim().charAt(0).toLocaleUpperCase("vi") || "?";
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="cIcon">
      <path d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9a4.6 4.6 0 1 1 6.5 6.5L12 20.3Z"
        fill={filled ? "var(--brand-red)" : "none"} stroke={filled ? "var(--brand-red)" : "currentColor"}
        strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function CommentIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="cIcon"><path d="M21 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.3-3.6A7.5 7.5 0 1 1 21 11.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
}
function ShareIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="cIcon"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M12 15V4m0 0L8 8m4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Composer({ me, onPosted, flash }: { me: string; onPosted: (post: FeedPost) => void; flash: (m: string) => void }) {
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }
  function clearImage() {
    setFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit() {
    if (busy || (!caption.trim() && !file)) return;
    setBusy(true);
    const fd = new FormData();
    fd.set("caption", caption.trim());
    if (file) fd.set("image", file);
    const res = await createPost(fd);
    setBusy(false);
    if (!res.ok) { flash(res.message ?? "Không đăng được bài."); return; }
    onPosted({
      id: res.id ?? `tmp-${Date.now()}`,
      author: res.author ?? me,
      caption: caption.trim(),
      image: res.imageUrl ?? null,
      timeAgo: "Vừa xong",
      likes: 0,
      likedByMe: false,
      comments: [],
    });
    setCaption("");
    clearImage();
    flash("Đã đăng bài viết của bạn");
  }

  return (
    <section className="cComposer" aria-label="Tạo bài viết">
      <div className="cComposerTop">
        <span className="cAvatar" aria-hidden="true">{initial(me)}</span>
        <textarea className="cComposerInput" rows={2} placeholder="Chia sẻ một khoảnh khắc, một địa điểm hay một câu chuyện vùng miền…"
          value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={2000} />
      </div>
      {preview && (
        <div className="cComposerPreview">
          <img src={preview} alt="Ảnh sẽ đăng" />
          <button type="button" className="cPreviewRemove" onClick={clearImage} aria-label="Bỏ ảnh">×</button>
        </div>
      )}
      <div className="cComposerActions">
        <button type="button" className="cComposerPhoto" onClick={() => fileRef.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="cIcon"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="8.5" cy="10" r="1.6" fill="currentColor" /><path d="m5 17 4.5-4 3 2.5L16 11l3 3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
          Thêm ảnh
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />
        <button type="button" className="cComposerSubmit" onClick={submit} disabled={busy || (!caption.trim() && !file)}>
          {busy ? "Đang đăng…" : "Đăng"}
        </button>
      </div>
    </section>
  );
}

function PostCard({ post, signedIn, onLike, onComment, onShare, flash }: {
  post: FeedPost;
  signedIn: boolean;
  onLike: (p: FeedPost) => void;
  onComment: (id: string, text: string) => void;
  onShare: (id: string) => void;
  flash: (m: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? post.comments : post.comments.slice(0, 2);

  function send() {
    const text = draft.trim();
    if (!text) return;
    if (!signedIn) { flash("Đăng nhập để bình luận."); return; }
    onComment(post.id, text);
    setDraft("");
  }

  return (
    <article className="cPost">
      <header className="cPostHead">
        <span className="cAvatar" aria-hidden="true">{initial(post.author)}</span>
        <div className="cPostWho">
          <strong>{post.author}</strong>
          <span>{post.timeAgo}</span>
        </div>
      </header>

      {post.caption && <p className="cCaption cCaptionTop">{post.caption}</p>}

      {post.image && (
        <div className="cPostImage">
          <img src={post.image} alt={`Ảnh của ${post.author}`} loading="lazy" />
        </div>
      )}

      <div className="cPostActions">
        <button type="button" onClick={() => signedIn ? onLike(post) : flash("Đăng nhập để thả tim.")} className={post.likedByMe ? "cActive" : ""} aria-pressed={post.likedByMe} aria-label="Thích">
          <HeartIcon filled={post.likedByMe} />
        </button>
        <button type="button" aria-label="Bình luận"><CommentIcon /></button>
        <button type="button" onClick={() => onShare(post.id)} aria-label="Chia sẻ"><ShareIcon /></button>
      </div>

      <div className="cPostBody">
        <p className="cLikes">{post.likes.toLocaleString("vi-VN")} lượt thích</p>
        {post.comments.length > 2 && !expanded && (
          <button type="button" className="cViewAll" onClick={() => setExpanded(true)}>Xem tất cả {post.comments.length} bình luận</button>
        )}
        <ul className="cComments">
          {visible.map((c) => <li key={c.id}><strong>{c.author}</strong> {c.text}</li>)}
        </ul>
      </div>

      <div className="cAddComment">
        <input value={draft} onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } }}
          placeholder={signedIn ? "Thêm bình luận…" : "Đăng nhập để bình luận"} aria-label="Thêm bình luận" />
        <button type="button" onClick={send} disabled={!draft.trim()}>Đăng</button>
      </div>
    </article>
  );
}

export default function CommunityFeed({ data, placeholder }: { data: CommunityFeedData; placeholder: string }) {
  const [posts, setPosts] = useState<FeedPost[]>(data.posts);
  const [toast, setToast] = useState<string | null>(null);
  void placeholder;

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  }

  function onPosted(post: FeedPost) {
    setPosts((prev) => [post, ...prev]);
  }

  async function onLike(post: FeedPost) {
    const next = !post.likedByMe;
    // optimistic
    setPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, likedByMe: next, likes: p.likes + (next ? 1 : -1) } : p));
    const res = await toggleLike(post.id, next);
    if (!res.ok) {
      // revert
      setPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, likedByMe: !next, likes: p.likes + (next ? -1 : 1) } : p));
      flash(res.message ?? "Không thực hiện được.");
    }
  }

  async function onComment(postId: string, text: string) {
    const tempId = `tmp-${Date.now()}`;
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...p.comments, { id: tempId, author: data.me, text }] } : p));
    const res = await addComment(postId, text);
    if (!res.ok) {
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: p.comments.filter((c) => c.id !== tempId) } : p));
      flash(res.message ?? "Chưa gửi được bình luận.");
      return;
    }
    // thay id/author tạm bằng dữ liệu thật
    setPosts((prev) => prev.map((p) => p.id === postId
      ? { ...p, comments: p.comments.map((c) => c.id === tempId ? { id: res.id ?? tempId, author: res.author ?? data.me, text } : c) }
      : p));
  }

  function onShare(_postId: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    flash("Đã sao chép liên kết để chia sẻ");
  }

  return (
    <div className="cFeed">
      {data.signedIn ? (
        <Composer me={data.me} onPosted={onPosted} flash={flash} />
      ) : (
        <div className="cGate">
          <p>Đăng nhập để chia sẻ bài viết, thả tim và bình luận cùng cộng đồng.</p>
          <Link className="cGateBtn" href="/auth">Đăng nhập / Đăng ký</Link>
        </div>
      )}

      {posts.length === 0 ? (
        <p className="cEmpty">Chưa có bài viết nào. Hãy là người đầu tiên chia sẻ khoảnh khắc vùng miền của bạn!</p>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} signedIn={data.signedIn} onLike={onLike} onComment={onComment} onShare={onShare} flash={flash} />
        ))
      )}

      {toast && <div className="cToast" role="status">{toast}</div>}
    </div>
  );
}
