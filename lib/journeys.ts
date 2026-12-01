import data from "@/content/journeys.json";
import type { JourneyContent, Place } from "@/types/journeys";

export function getJourneyContent(): JourneyContent {
  const content = data as JourneyContent;
  const ids = new Set<string>();
  for (const place of content.places) {
    if (ids.has(place.slug) || !place.name || !place.image.startsWith("/") || place.x < 0 || place.x > 100 || place.y < 0 || place.y > 100 || !["village", "destination"].includes(place.kind)) throw new Error("Invalid journey content");
    ids.add(place.slug);
  }
  if (new Set(content.provinces).size !== 63) throw new Error("Expected 63 historical provinces");
  return content;
}
export function getPlace(slug: string): Place | undefined { return getJourneyContent().places.find(place => place.slug === slug); }
export function placeHref(place: Place) { return place.kind === "destination" ? `/kham-pha/${place.slug}` : `/chuyen-dia-phuong?lang=${place.slug}`; }
export function normalizeSearch(value: string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim(); }
export function createProvinceIndex(provinces: string[]) {
  const index = new Map<string, string[]>();
  for (const province of provinces) {
    const normalized = normalizeSearch(province);
    for (let start = 0; start < normalized.length; start++) for (let end = start + 1; end <= normalized.length; end++) {
      const key = normalized.slice(start, end);
      const values = index.get(key) ?? [];
      if (!values.includes(province)) values.push(province);
      index.set(key, values);
    }
  }
  return index;
}
