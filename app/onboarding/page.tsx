import SiteHeader from "@/app/components/site-header";
import { getAuthPageContent } from "@/lib/auth-content";
import { getMainPageContent } from "@/lib/content";
import { getHeaderUser } from "@/lib/supabase/header-user";
import ProfileForm from "./profile-form";
import "./onboarding.css";

export const instant = false;

export default async function OnboardingPage() {
  const [content, main, headerUser] = await Promise.all([getAuthPageContent(), getMainPageContent(), getHeaderUser()]);
  return (
    <main className="onboardingPage">
      <SiteHeader content={main.header} user={headerUser} />
      <section className="onboardingIntro"><span aria-hidden="true">LÔ<br />CỒ<br />LÚP</span><div><h1>{content.onboarding.title}</h1><p>{content.onboarding.description}</p></div></section>
      <section className="onboardingFormPanel"><ProfileForm content={content.onboarding} initialAvatarUrl={headerUser?.avatarUrl} /></section>
    </main>
  );
}
