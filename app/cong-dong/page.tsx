import { connection } from "next/server";
import JourneyShell from "@/app/components/journey-shell";
import { getCommunityContent } from "@/lib/community-content";
import { getCommunityFeed } from "@/lib/community";
import CommunityFeed from "./community-feed";
import "./cong-dong.css";

export const instant = false;
export const metadata = { title: "Cộng đồng | LÔ CỒ LÚP" };

export default async function CongDongPage() {
  // Trang đọc phiên đăng nhập + dữ liệu động -> render tại request.
  await connection();
  const content = getCommunityContent();
  const feed = await getCommunityFeed();

  return (
    <JourneyShell>
      <main className="communityPage">
        <header className="communityHero">
          <h1>{content.hero.title}</h1>
          <p>{content.hero.subtitle}</p>
        </header>
        <CommunityFeed data={feed} placeholder={content.hero.composerPlaceholder} />
      </main>
    </JourneyShell>
  );
}
