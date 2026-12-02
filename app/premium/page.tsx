import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/app/components/site-header";
import { getMainPageContent } from "@/lib/content";
import { getPremiumPageContent } from "@/lib/premium-content";
import { getHeaderUser } from "@/lib/supabase/header-user";
import PremiumPlans from "./premium-plans";
import "./premium.css";

export const instant = false;

export default async function PremiumPage() {
  const [main, content, headerUser] = await Promise.all([getMainPageContent(), getPremiumPageContent(), getHeaderUser()]);
  if (!headerUser) redirect("/auth");

  return (
    <main className="premiumPage">
      <SiteHeader content={main.header} user={headerUser} />
      <div className="premiumShell">
        {/* <Link className="premiumBackLink" href="/account">{content.backLabel}</Link> */}
        <header className="premiumHeading">
          <h1>{content.title}</h1>
          <p>{content.description}</p>
        </header>
        <PremiumPlans content={content} />
      </div>
    </main>
  );
}
