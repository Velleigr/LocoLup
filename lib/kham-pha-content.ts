
import data from "@/content/kham-pha.json";

export type ExploreSection = {
  id: string;
  title: string;
  body: string;
};

export type ExploreContent = {
  page: "kham-pha";
  schemaVersion: number;

  hero: {
    crumbSuffix: string;
    headingLead: string;
    headingEm: string;
    headingTail: string;
    tag: string;
  };

  empty: {
    heading: string;
    body: string;
    cta: string;
  };

  detail: {
    sourceLabel: string;
    historicalNote: string;
    mapLinkText: string;
    ctaPrefix: string;
  };
};

export function getExploreContent(): ExploreContent {
  const content = data as ExploreContent;

  if (
    content.page !== "kham-pha" ||
    content.schemaVersion !== 1
  ) {
    throw new Error("Invalid kham-pha content contract");
  }

  return content;
}
