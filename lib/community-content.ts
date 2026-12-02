import data from "@/content/cong-dong.json";
import type { CommunityContent } from "@/types/community-content";

export function getCommunityContent(): CommunityContent {
  const content = data as CommunityContent;
  if (content.schemaVersion !== 1 || content.page !== "cong-dong" || !Array.isArray(content.posts)) {
    throw new Error("Invalid community content contract");
  }
  return content;
}
