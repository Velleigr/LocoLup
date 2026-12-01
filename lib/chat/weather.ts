import "server-only";

export type WeatherResult = {
  ok: boolean;
  province: string;
  summary?: string;
  tempC?: number;
  feelsLikeC?: number;
  humidity?: number;
  windKmh?: number;
  description?: string;
  error?: string;
};

// Mã thời tiết WMO -> mô tả tiếng Việt (Open-Meteo dùng chuẩn này).
const WMO: Record<number, string> = {
  0: "trời quang",
  1: "ít mây",
  2: "có mây",
  3: "nhiều mây",
  45: "sương mù",
  48: "sương mù đóng băng",
  51: "mưa phùn nhẹ",
  53: "mưa phùn",
  55: "mưa phùn dày",
  56: "mưa phùn băng giá",
  57: "mưa phùn băng giá nặng",
  61: "mưa nhỏ",
  63: "mưa vừa",
  65: "mưa to",
  66: "mưa băng giá",
  67: "mưa băng giá nặng",
  71: "tuyết nhẹ",
  73: "tuyết vừa",
  75: "tuyết dày",
  77: "hạt tuyết",
  80: "mưa rào nhẹ",
  81: "mưa rào",
  82: "mưa rào dữ dội",
  85: "mưa tuyết nhẹ",
  86: "mưa tuyết dày",
  95: "giông bão",
  96: "giông kèm mưa đá nhẹ",
  99: "giông kèm mưa đá nặng",
};

async function geocode(
  province: string,
): Promise<{ lat: number; lon: number; label: string } | null> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", province);
  url.searchParams.set("count", "5");
  url.searchParams.set("language", "vi");
  url.searchParams.set("format", "json");

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json();
  const results: Array<{
    latitude: number;
    longitude: number;
    name: string;
    country_code?: string;
    admin1?: string;
  }> = data?.results ?? [];
  if (results.length === 0) return null;

  // Ưu tiên kết quả ở Việt Nam.
  const vn = results.find((r) => r.country_code === "VN") ?? results[0];
  return {
    lat: vn.latitude,
    lon: vn.longitude,
    label: vn.admin1 ? `${vn.name}, ${vn.admin1}` : vn.name,
  };
}

/**
 * Lấy thời tiết hiện tại cho một tỉnh (tiếng Việt) qua Open-Meteo.
 * Tra toạ độ theo tên tỉnh, không cần API key.
 */
export async function getWeatherForProvince(
  province: string,
): Promise<WeatherResult> {
  try {
    const place = await geocode(province);
    if (!place) {
      return {
        ok: false,
        province,
        error: `Không tìm thấy toạ độ cho "${province}".`,
      };
    }

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(place.lat));
    url.searchParams.set("longitude", String(place.lon));
    url.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    );
    url.searchParams.set("timezone", "Asia/Ho_Chi_Minh");
    url.searchParams.set("wind_speed_unit", "kmh");

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return {
        ok: false,
        province,
        error: `Không lấy được thời tiết (HTTP ${res.status}).`,
      };
    }
    const data = await res.json();
    const cur = data?.current ?? {};
    const code = Number(cur.weather_code);
    const desc = WMO[code] ?? "không rõ";
    const temp = Math.round(cur.temperature_2m);

    return {
      ok: true,
      province,
      summary: `Thời tiết ${place.label}: ${desc}, ${temp}°C.`,
      tempC: temp,
      feelsLikeC: Math.round(cur.apparent_temperature),
      humidity: cur.relative_humidity_2m,
      windKmh: Math.round(cur.wind_speed_10m),
      description: desc,
    };
  } catch (err) {
    return {
      ok: false,
      province,
      error:
        err instanceof Error ? err.message : "Lỗi mạng khi gọi API thời tiết.",
    };
  }
}
