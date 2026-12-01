import { getMainPageContent } from "@/lib/content";

export async function GET() {
  const content = await getMainPageContent();
  return Response.json(content);
}
