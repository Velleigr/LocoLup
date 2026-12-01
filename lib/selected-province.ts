import "server-only";
import { cookies } from "next/headers";
import { getJourneyContent } from "@/lib/journeys";

export const DEFAULT_PROVINCE = "Phú Yên";
const COOKIE_NAME = "locolup_province";

export async function getSelectedProvince(): Promise<string> {
  try {
    const store = await cookies();
    const value = store.get(COOKIE_NAME)?.value;
    if (!value) return DEFAULT_PROVINCE;
    const decoded = decodeURIComponent(value);
    const provinces = getJourneyContent().provinces;
    return provinces.includes(decoded) ? decoded : DEFAULT_PROVINCE;
  } catch {
    return DEFAULT_PROVINCE;
  }
}
