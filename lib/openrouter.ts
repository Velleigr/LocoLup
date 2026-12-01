import "server-only";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export type ORRole = "system" | "user" | "assistant" | "tool";

export type ORToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};

export type ORMessage = {
  role: ORRole;
  content: string | null;
  tool_calls?: ORToolCall[];
  tool_call_id?: string;
  name?: string;
};

export type ORTool = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};

export type ORChoiceMessage = {
  role: "assistant";
  content: string | null;
  tool_calls?: ORToolCall[];
};

export type ORResponse = {
  choices?: Array<{ message?: ORChoiceMessage; finish_reason?: string }>;
  error?: { message?: string };
};

type CallOptions = {
  messages: ORMessage[];
  tools?: ORTool[];
  /** Bật tìm kiếm internet qua plugin "web" của OpenRouter. */
  web?: boolean;
  temperature?: number;
};

/**
 * Gọi OpenRouter (API tương thích OpenAI). Model lấy từ OPENROUTER_MODEL.
 */
export async function callOpenRouter(opts: CallOptions): Promise<ORResponse> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw new Error("Chưa cấu hình OPENROUTER_API_KEY trên máy chủ.");
  }
  const model = process.env.OPENROUTER_MODEL;
  if (!model) {
    throw new Error("Chưa cấu hình OPENROUTER_MODEL trên máy chủ.");
  }

  const body: Record<string, unknown> = {
    model,
    messages: opts.messages,
    temperature: opts.temperature ?? 0.4,
  };
  if (opts.tools?.length) body.tools = opts.tools;
  if (opts.web) body.plugins = [{ id: "web", max_results: 3 }];

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // Ghi nhận nguồn gọi (OpenRouter khuyến nghị, không bắt buộc).
      "HTTP-Referer":
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      "X-Title": "LocoLup",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text();
    const err = new Error(
      `OpenRouter HTTP ${res.status}: ${detail.slice(0, 300)}`,
    );
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }

  return (await res.json()) as ORResponse;
}
