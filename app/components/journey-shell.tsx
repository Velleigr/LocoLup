import Link from "next/link";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";
import { getMainPageContent } from "@/lib/content";
import { getHeaderUser } from "@/lib/supabase/header-user";

export default async function JourneyShell({children, revealHeader = true}: {children: React.ReactNode; revealHeader?: boolean}) {
  const [content, user] = await Promise.all([getMainPageContent(), getHeaderUser()]);
  return <><SiteHeader content={content.header} user={user} alwaysCompact={!revealHeader} /><div className={`journeyShell ${revealHeader ? "journeyShellReveal" : ""}`}>{children}<SiteFooter nav={content.header.navigation} logo={content.header.logo} brand="LÔ CỒ LÚP" tagline="Đi để hiểu một miền." copyright="© 2026 LÔ CỒ LÚP" /></div></>;
}
