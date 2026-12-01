import SiteHeader from "@/app/components/site-header";
import { getAuthPageContent } from "@/lib/auth-content";
import { getMainPageContent } from "@/lib/content";
import { getHeaderUser } from "@/lib/supabase/header-user";
import AuthForm from "./auth-form";
import "./auth.css";

export const instant = false;

export default async function AuthPage() {
  const [content, main, headerUser] = await Promise.all([getAuthPageContent(), getMainPageContent(), getHeaderUser()]);
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return (
    <main className="authPage">
      <SiteHeader content={main.header} user={headerUser} alwaysCompact hamburgerOnly />
      <section className="authArtwork" aria-label="Lời mời khám phá">
        <div className="authOrbit" aria-hidden="true"><span /><span /><span /></div>
        <p>{content.artwork.statement}</p><small>{content.artwork.note}</small>
      </section>
      <section className="authPanel" aria-label="Đăng nhập hoặc đăng ký"><AuthForm content={content} configured={configured} /></section>
    </main>
  );
}
