"use client";

import { useActionState, useState } from "react";
import type { AuthPageContent } from "@/types/auth-content";
import { authenticate, signInWithGoogle } from "./actions";
import { initialAuthState } from "./state";

function GoogleMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.35 12.18c0-.72-.06-1.25-.2-1.8H12v3.47h5.37a4.7 4.7 0 0 1-2 3l-.02.12 2.9 2.24.2.02c1.86-1.72 2.9-4.25 2.9-7.05Z"/><path d="M12 21.7c2.65 0 4.87-.87 6.5-2.47l-3.13-2.38c-.84.57-1.95.97-3.37.97a5.85 5.85 0 0 1-5.54-4.04l-.12.01-3.02 2.34-.04.11A9.82 9.82 0 0 0 12 21.7Z"/><path d="M6.46 13.78A5.9 5.9 0 0 1 6.13 12c0-.62.11-1.22.32-1.78v-.12L3.4 7.73l-.1.05A9.74 9.74 0 0 0 2.2 12c0 1.52.37 2.96 1.08 4.22l3.18-2.44Z"/><path d="M12 6.18c1.85 0 3.1.8 3.82 1.46l2.74-2.67A9.25 9.25 0 0 0 12 2.3a9.82 9.82 0 0 0-8.72 5.48l3.17 2.44A5.87 5.87 0 0 1 12 6.18Z"/></svg>;
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.4-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.4 5.5-9.5 5.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.7" />
      {!visible && <path d="m4 4 16 16" />}
    </svg>
  );
}

export default function AuthForm({ content, configured }: { content: AuthPageContent; configured: boolean }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [state, action, pending] = useActionState(authenticate, initialAuthState);
  const [googleState, googleAction, googlePending] = useActionState(signInWithGoogle, initialAuthState);
  const copy = content[mode === "signin" ? "signIn" : "signUp"];
  const message = googleState.message || state.message;
  const messageStatus = googleState.message ? googleState.status : state.status;

  return (
    <div className="authFormWrap">
      <div className="authHeading"><h1>{copy.title}</h1><p>{copy.description}</p></div>
      {!configured && <p className="authSetupNotice" role="status">Đăng nhập đang chờ cấu hình Supabase trong <code>.env.local</code>. Form vẫn hiển thị để kiểm tra giao diện nhưng chưa thể tạo hoặc lưu tài khoản.</p>}
      <form action={googleAction}><button className="googleButton" type="submit" disabled={!configured || googlePending}><GoogleMark />{googlePending ? "Đang mở Google…" : content.googleLabel}</button></form>
      <div className="authDivider"><span>{content.dividerLabel}</span></div>
      <form className="authForm" action={action}>
        <input type="hidden" name="intent" value={mode} />
        {mode === "signup" && <label>{content.fields.name}<input name="displayName" autoComplete="name" required /></label>}
        <label>{content.fields.email}<input name="email" type="email" autoComplete="email" required /></label>
        <label>{content.fields.password}<span className="passwordField"><input name="password" type={passwordVisible ? "text" : "password"} minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} required /><button type="button" aria-label={passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={passwordVisible} onClick={() => setPasswordVisible((value) => !value)}><EyeIcon visible={passwordVisible} /></button></span></label>
        {message && <p className={`authMessage authMessage${messageStatus}`} role="status">{message}</p>}
        <button className="authSubmit" type="submit" disabled={!configured || pending}>{pending ? "Đang xử lý…" : copy.submitLabel}</button>
      </form>
      <button className="authSwitch" type="button" onClick={() => setMode((value) => value === "signin" ? "signup" : "signin")}>{copy.switchLabel}</button>
      <p className="authConsent">{content.consent}</p>
    </div>
  );
}
