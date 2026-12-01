import { connection } from "next/server";
import HomeExperience from "./home-experience";
import { getMainPageContent } from "@/lib/content";
import { getHeaderUser } from "@/lib/supabase/header-user";

export const instant = false;

export default async function Home() {
  // Trang phụ thuộc phiên đăng nhập (Supabase đọc thời gian/cookie) -> render tại request.
  await connection();
  const [content, headerUser] = await Promise.all([getMainPageContent(), getHeaderUser()]);
  return <HomeExperience content={content} headerUser={headerUser} />;
}
