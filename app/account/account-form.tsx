"use client";

import { useActionState, useEffect, useState } from "react";
import { initialAuthState } from "@/app/auth/state";
import { saveProfile } from "@/app/onboarding/actions";

type AccountFormProps = {
  displayName: string;
  birthDate: string;
  phone: string;
  interests: string[];
  avatarUrl: string | null;
};

export default function AccountForm({ displayName, birthDate, phone, interests, avatarUrl }: AccountFormProps) {
  const [state, action, pending] = useActionState(saveProfile, initialAuthState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(avatarUrl);

  useEffect(() => () => {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function previewAvatar(file?: File) {
    setPreviewUrl((current) => {
      if (current?.startsWith("blob:")) URL.revokeObjectURL(current);
      return file ? URL.createObjectURL(file) : avatarUrl;
    });
  }

  return (
    <form className="accountForm" action={action}>
      <input type="hidden" name="returnTo" value="/account" />
      <div className="accountAvatarEditor">
        <span className="accountAvatarPreview" aria-hidden="true">
          {previewUrl ? (
            // User-selected blob and remote provider images bypass optimization.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" referrerPolicy="no-referrer" />
          ) : <span>{displayName.charAt(0).toLocaleUpperCase("vi") || "L"}</span>}
        </span>
        <label>
          <strong>Thay ảnh đại diện</strong>
          <small>JPG, PNG hoặc WebP · tối đa 3 MB</small>
          <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => previewAvatar(event.target.files?.[0])} />
        </label>
      </div>

      <div className="accountFieldGrid">
        <label><span>Tên hiển thị</span><input name="displayName" defaultValue={displayName} placeholder="Tên bạn muốn hiển thị" autoComplete="name" required /></label>
        <label><span>Số điện thoại</span><input name="phone" type="tel" defaultValue={phone} placeholder="Ví dụ: +84 912 345 678" autoComplete="tel" inputMode="tel" /></label>
        <label><span>Ngày sinh</span><input name="birthDate" type="date" defaultValue={birthDate} autoComplete="bday" required /></label>
      </div>
      <label><span>Sở thích khám phá</span><textarea name="interests" rows={4} defaultValue={interests.join(", ")} placeholder="Ví dụ: nghề thủ công, ẩm thực, làng chài" /><small>Phân tách từng sở thích bằng dấu phẩy.</small></label>
      {state.message && <p className="accountFormMessage" role="status">{state.message}</p>}
      <button className="accountSaveButton" type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu thay đổi"}</button>
    </form>
  );
}
