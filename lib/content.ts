import mainContent from "@/content/home.json";
import type { MainPageContent } from "@/types/main-content";

export async function getMainPageContent(): Promise<MainPageContent> {
  const content = mainContent as MainPageContent;

  if (
    content.schemaVersion !== 1 ||
    content.page !== "home" ||
    content.hero.stories.length === 0 ||
    content.hero.decorativeImages.length === 0 ||
    content.editorialJourney.panels.length < 2 ||
    content.stackedStories.stories.length < 2 ||
    content.artwork.images.length === 0 ||
    content.artwork.passages.length === 0 ||
    content.moreTrail.photos.length === 0
  ) {
    throw new Error("Invalid home-page content contract");
  }

  return content;
}
