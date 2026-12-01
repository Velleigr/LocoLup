import "server-only";
import { getJourneyContent, normalizeSearch } from "@/lib/journeys";
import {
  getProvinceContent,
  type PlaceContent,
} from "@/lib/province-content";

function provinceSlug(name: string): string {
  return normalizeSearch(name).replace(/\s+/g, "-");
}

function trim(text: string, max: number): string {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max).trimEnd()}…` : t;
}

/**
 * Dựng phần "kiến thức nền" cho chatbot từ dữ liệu địa phương trong repo
 * (journeys.json + content/provinces/*.json). Nhờ vậy AI trả lời dựa trên
 * nội dung LÔ CỒ LÚP đã biên soạn thay vì tự bịa.
 */
export function buildChatContext(province: string): string {
  const journey = getJourneyContent();
  const lines: string[] = [];

  lines.push(
    `LÔ CỒ LÚP là nền tảng khám phá ${journey.provinces.length} tỉnh thành lịch sử của Việt Nam, tập trung vào cảnh sắc, ký ức văn hoá và làng nghề địa phương.`,
  );
  lines.push(`Tỉnh người dùng đang chọn trên web: ${province}.`);

  const pc = getProvinceContent(provinceSlug(province));

  if (pc) {
    const addGroup = (
      label: string,
      group: Record<string, PlaceContent>,
    ) => {
      const keys = Object.keys(group);
      if (keys.length === 0) return;
      lines.push(`\n${label} tại ${pc.province}:`);
      for (const key of keys) {
        const item = group[key];
        const first = item.sections?.[0]?.body ?? "";
        const sub = item.subtitle ? ` — ${item.subtitle}` : "";
        lines.push(`• ${item.name}${sub}: ${trim(first, 220)}`);
      }
    };
    addGroup("ĐIỂM ĐẾN", pc.destinations);
    addGroup("LÀNG NGHỀ", pc.craftVillages);
  } else {
    // Chưa có nội dung chi tiết: dùng phần giới thiệu trong journeys.json.
    const places = journey.places;
    if (places.length > 0) {
      lines.push("\nĐịa điểm & làng nghề nổi bật (dữ liệu LÔ CỒ LÚP):");
      for (const pl of places) {
        const kind = pl.kind === "village" ? "làng nghề" : "điểm đến";
        const sub = pl.subtitle ? `${pl.subtitle}. ` : "";
        lines.push(
          `• ${pl.name} (${kind}): ${sub}${trim(pl.intro || pl.paragraphs?.[0] || "", 180)}`,
        );
      }
    }
    lines.push(
      `\n(Chưa có nội dung chi tiết biên soạn cho ${province}. Khi thiếu dữ liệu, hãy nói rõ bạn đang cung cấp thông tin tổng quan và có thể tra cứu thêm trên internet.)`,
    );
  }

  return lines.join("\n");
}
