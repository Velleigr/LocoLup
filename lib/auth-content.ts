import authContent from "@/content/auth.json";
import type { AuthPageContent } from "@/types/auth-content";

export async function getAuthPageContent(): Promise<AuthPageContent> {
  const content = authContent as AuthPageContent;
  if (content.schemaVersion !== 1 || content.page !== "auth") throw new Error("Invalid auth-page content contract");
  return content;
}
