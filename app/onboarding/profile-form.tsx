"use client";

import { useActionState, useEffect, useState } from "react";
import type { AuthPageContent } from "@/types/auth-content";
import { initialAuthState } from "@/app/auth/state";
import { saveProfile } from "./actions";

export default function ProfileForm({ content, initialAvatarUrl = null }: { content: AuthPageContent["onboarding"]; initialAvatarUrl?: string | null }) {
  const [state, action, pending] = useActionState(saveProfile, initialAuthState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialAvatarUrl);

  useEffect(() => () => {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function previewAvatar(file?: File) {
    setPreviewUrl((current) => {
      if (current?.startsWith("blob:")) URL.revokeObjectURL(current);
      return file ? URL.createObjectURL(file) : initialAvatarUrl;
    });
  }

  return (
    <form className="profileForm" action={action}>
      <label>{content.fields.displayName}<input name="displayName" autoComplete="name" required /></label>
      <label>{content.fields.phone}<input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+84 912 345 678" /></label>
      <label>{content.fields.birthDate}<input name="birthDate" type="date" autoComplete="bday" required /></label>
      <label>{content.fields.interests}<textarea name="interests" rows={3} aria-describedby="interests-hint" /><small id="interests-hint">{content.interestsHint}</small></label>
      <label className="avatarUploadLabel">
        <span>Ảnh đại diện</span>
        <span className="avatarUploadControl">
          <span className="avatarPreview" aria-hidden="true">
            {previewUrl ? (
              // Blob previews cannot be routed through the Next.js image optimizer.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="" />
            ) : <span>+</span>}
          </span>
          <span className="avatarUploadCopy"><strong>Chọn ảnh từ máy</strong><small>JPG, PNG hoặc WebP · tối đa 3 MB</small></span>
          <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => previewAvatar(event.target.files?.[0])} />
        </span>
      </label>
      {state.message && <p className="profileMessage" role="status">{state.message}</p>}
      <button type="submit" disabled={pending}>{pending ? "Đang lưu…" : content.submitLabel}</button>
    </form>
  );
}
