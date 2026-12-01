import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/app/components/site-header";
import { getMainPageContent } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { HeaderUser } from "@/types/header-user";
import AccountForm from "./account-form";
import { signOut } from "./actions";
import "./account.css";

export const instant = false;

export default async function AccountPage() {
  const [main, supabase] = await Promise.all([getMainPageContent(), createClient()]);
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/auth");

  const [{ data: profile }, { data: membership }] = await Promise.all([
    supabase.from("profiles").select("display_name, birth_date, phone, interests, avatar_url").eq("id", user.id).maybeSingle(),
    supabase.from("memberships").select("status").eq("user_id", user.id).maybeSingle(),
  ]);

  const metadata = user.user_metadata ?? {};
  const displayName = profile?.display_name || metadata.display_name || metadata.full_name || metadata.name || user.email?.split("@")[0] || "Bạn đồng hành";
  const avatarUrl = profile?.avatar_url || metadata.avatar_url || metadata.picture || null;
  const headerUser: HeaderUser = { displayName, avatarUrl };
  const membershipLabel = membership?.status === "premium" ? "Premium" : "Thành viên";
  const joinedAt = new Intl.DateTimeFormat("vi-VN", { month: "long", year: "numeric" }).format(new Date(user.created_at));

  return (
    <main className="accountPage">
      <SiteHeader content={main.header} user={headerUser} alwaysCompact hamburgerOnly />
      <aside className="accountIdentity">
        <Link href="/" className="accountHomeLink">Về trang chủ</Link>
        <div className="accountIdentityBody">
          <div className="accountIdentityAvatar" aria-hidden="true">
            {avatarUrl ? (
              // Remote profile images can originate from Google or Supabase Storage.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" referrerPolicy="no-referrer" />
            ) : <span>{displayName.charAt(0).toLocaleUpperCase("vi")}</span>}
          </div>
          <h1>{displayName}</h1>
          <p>{user.email}</p>
          <dl>
            <div><dt>Hạng tài khoản</dt><dd>{membershipLabel}</dd></div>
            <div><dt>Đồng hành từ</dt><dd>{joinedAt}</dd></div>
          </dl>
          <Link className="accountUpgrade" href="/premium">{membership?.status === "premium" ? "Xem gói Premium" : "Nâng cấp Premium"}</Link>
        </div>
        <form action={signOut}><button className="accountSignOut" type="submit">Đăng xuất</button></form>
      </aside>
      <section className="accountDetails" aria-labelledby="account-details-title">
        <div className="accountDetailsHeading">
          <h2 id="account-details-title">Thông tin cá nhân</h2>
          <p>Cập nhật thông tin để những gợi ý vùng miền phù hợp hơn với cách bạn muốn khám phá.</p>
        </div>
        <AccountForm displayName={displayName} birthDate={profile?.birth_date ?? ""} phone={profile?.phone ?? user.phone ?? ""} interests={profile?.interests ?? []} avatarUrl={avatarUrl} />
      </section>
    </main>
  );
}
