"use client";

import { useEffect, useRef, useState } from "react";
import { mdToHtml } from "@/lib/markdown";
import "./chat-bubble.css";

type Message = {
  role: "user" | "assistant";
  text: string;
  error?: boolean;
};

type Access = "unknown" | "anon" | "normal" | "premium";

const GREETING: Message = {
  role: "assistant",
  text: "Chào bạn 👋 Mình là Lô Cồ. Hỏi mình về điểm đến, làng nghề, hoặc thời tiết tỉnh bạn đang chọn nhé!",
};

export default function ChatBubble() {
  const [open, setOpen] = useState(false);
  const [access, setAccess] = useState<Access>("unknown");
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  // Lấy quyền truy cập khi mở lần đầu.
  useEffect(() => {
    if (!open || access !== "unknown") return;
    let alive = true;
    fetch("/api/chat", { method: "GET" })
      .then((r) => r.json())
      .then((d) => {
        if (alive) setAccess((d?.access as Access) ?? "anon");
      })
      .catch(() => {
        if (alive) setAccess("anon");
      });
    return () => {
      alive = false;
    };
  }, [open, access]);

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open, access]);

  async function send() {
    const text = input.trim();
    if (!text || loading || access !== "premium") return;

    const next = [...messages, { role: "user" as const, text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
        messages: next
          .filter((m) => !m.error)
          .slice(1)
          .slice(-12)
          .map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });
      const data = await res.json();
      if (res.status === 403) {
        setAccess((data?.access as Access) ?? "anon");
        return;
      }
      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: data.error ?? "Có lỗi xảy ra, thử lại nhé.",
            error: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: data.reply },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Không kết nối được máy chủ. Thử lại nhé.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const gated = access === "anon" || access === "normal";

  return (
    <div className="lc-chat-root">
      {open && (
        <section
          className="lc-chat-panel"
          role="dialog"
          aria-label="Trò chuyện với Nẫu AI"
        >
          <header className="lc-chat-header">
            <div>
              <strong>Nẫu AI</strong> <small>· trợ lý du lịch</small>
            </div>
            <button
              className="lc-chat-close"
              onClick={() => setOpen(false)}
              aria-label="Đóng"
            >
              ×
            </button>
          </header>

          {gated ? (
            <div className="lc-chat-gate">
              <div className="lc-gate-icon" aria-hidden="true">
                ✦
              </div>
              {access === "anon" ? (
                <>
                  <h3>Trò chuyện cùng Lô Cồ</h3>
                  <p>
                    Đăng nhập và nâng cấp Premium để khám phá địa phương cùng trợ
                    lý Lô Cồ.
                  </p>
                  <a className="lc-gate-btn" href="/auth">
                    Đăng nhập / Đăng ký
                  </a>
                </>
              ) : (
                <>
                  <h3>Tính năng Premium</h3>
                  <p>
                    Nâng cấp Premium để mở khóa trợ lý Lô Cồ và khám phá sâu hơn
                    từng vùng đất.
                  </p>
                  <a className="lc-gate-btn" href="/premium">
                    Nâng cấp Premium
                  </a>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="lc-chat-log" ref={logRef}>
                {messages.map((m, i) => {
                  const cls = `lc-msg ${
                    m.role === "user" ? "lc-msg-user" : "lc-msg-bot"
                  } ${m.error ? "lc-msg-error" : ""}`;
                  // Tin của trợ lý render markdown (đậm/nghiêng/đề mục/gạch đầu dòng);
                  // tin người dùng và lỗi giữ nguyên text thường.
                  return m.role === "assistant" && !m.error ? (
                    <div
                      key={i}
                      className={`${cls} lc-md`}
                      dangerouslySetInnerHTML={{ __html: mdToHtml(m.text) }}
                    />
                  ) : (
                    <div key={i} className={cls}>
                      {m.text}
                    </div>
                  );
                })}
                {(loading || access === "unknown") && (
                  <div className="lc-msg lc-msg-bot">
                    <span className="lc-typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </span>
                  </div>
                )}
              </div>

              <form
                className="lc-chat-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <textarea
                  className="lc-chat-input"
                  rows={1}
                  placeholder="Nhập câu hỏi…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  disabled={access !== "premium"}
                />
                <button
                  className="lc-chat-send"
                  type="submit"
                  disabled={loading || !input.trim() || access !== "premium"}
                >
                  Gửi
                </button>
              </form>
            </>
          )}
        </section>
      )}

      <button
        className="lc-chat-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Đóng trò chuyện" : "Mở trò chuyện"}
        aria-expanded={open}
      >
        {open ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img className="lc-toggle-img" src="/media/pic/elements/Nau_AI.jpg" alt="" />
        )}
      </button>
    </div>
  );
}
