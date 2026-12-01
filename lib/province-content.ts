import phuYen from "@/content/provinces/Phu_Yen.json";

export type ContentSection = {
  id: string;
  title: string;
  body: string;
};

export type PlaceContent = {
  name: string;
  subtitle?: string;
  visitNotice?: string;
  sections: ContentSection[];
  alternateVersion?: { introQuote?: string; sections: ContentSection[] };
};

export type ProvinceContent = {
  province: string;
  slug: string;
  schemaVersion: number;
  destinations: Record<string, PlaceContent>;
  craftVillages: Record<string, PlaceContent>;
};

const provinces: Record<string, ProvinceContent> = {
  "phu-yen": phuYen,
};

const villageAliases: Record<string, Record<string, string>> = {
  "phu-yen": {
    "chieu-coi": "lang-det-chieu-coi-phu-tan",
    "banh-trang": "lang-banh-trang-hoa-da",
    "nuoc-mam": "lang-nuoc-mam-ganh-do",
    "lang-chai": "lang-chai-xuan-hai",
    "ruou-quan-de": "lang-ruou-quan-de",
    "choi": "lang-choi-dot-my-thanh",
  },
};

export function getProvinceContent(provinceSlug: string): ProvinceContent | null {
  return provinces[provinceSlug] ?? null;
}

export function getDestinations(provinceSlug: string): Record<string, PlaceContent> {
  return getProvinceContent(provinceSlug)?.destinations ?? {};
}

export function getCraftVillages(provinceSlug: string): Record<string, PlaceContent> {
  return getProvinceContent(provinceSlug)?.craftVillages ?? {};
}

export function getDestinationContent(provinceSlug: string, placeSlug: string): PlaceContent | null {
  return getDestinations(provinceSlug)[placeSlug] ?? null;
}

export function getCraftVillageContent(provinceSlug: string, villageSlug: string): PlaceContent | null {
  const villages = getCraftVillages(provinceSlug);
  const contentSlug = villageAliases[provinceSlug]?.[villageSlug] ?? villageSlug;
  return villages[contentSlug] ?? null;
}
