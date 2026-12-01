export type Place = {
  slug: string; kind: "destination" | "village"; name: string; subtitle: string;
  intro: string; paragraphs: string[]; image: string; imageAlt: string;
  gallery: string[]; icon: string; x: number; y: number;
  source: { label: string; url: string }; mapsQuery: string;
  category?: string;
};
export type JourneyContent = {
  map: { image: string; clouds: string; heading: string; description: string };
  provinces: string[]; places: Place[];
};
export type Review = { id: string; display_name: string; rating: number; body: string; created_at: string };
export type FormResult = { ok: boolean; message: string };
