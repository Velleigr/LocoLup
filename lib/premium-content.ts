import premiumContent from "@/content/premium.json";
import type { PremiumPageContent } from "@/types/premium-content";

export async function getPremiumPageContent(): Promise<PremiumPageContent> {
  const content = premiumContent as PremiumPageContent;
  if (content.schemaVersion !== 1 || content.page !== "premium" || content.plans.length !== 3 || !content.freeTier) throw new Error("Invalid premium-page content contract");
  return content;
}
