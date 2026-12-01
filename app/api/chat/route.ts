import { getSelectedProvince } from "@/lib/selected-province";
import { getWeatherForProvince } from "@/lib/chat/weather";
import { getChatAccess } from "@/lib/supabase/membership";
import { buildChatContext } from "@/lib/chat-context";
import {
  callOpenRouter,
  type ORMessage,
  type ORTool,
} from "@/lib/openrouter";

const MAX_TOOL_ROUNDS = 4;

type ClientMessage = { role: "user" | "assistant"; text: string };

const tools: ORTool[] = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description:
        "Lấy thời tiết hiện tại của một tỉnh ở Việt Nam. Nếu không nói tỉnh nào, dùng tỉnh người dùng đang chọn trên web.",
      parameters: {
        type: "object",
        properties: {
          province: {
            type: "string",
            description:
              "Tên tỉnh/thành, ví dụ 'Phú Yên'. Bỏ trống để dùng tỉnh đang chọn.",
          },
        },
      },
    },
  },
];

function systemPrompt(province: string, context: string): string {
  return (
    `Bạn là "Nẫu AI", trợ lý du lịch của website LÔ CỒ LÚP. ` +
    `Trả lời bằng tiếng Việt, thân thiện, ngắn gọn, đúng trọng tâm. ` +
    `Dùng markdown để nhấn mạnh: **in đậm** cho ý/tên quan trọng, *in nghiêng* khi cần, có thể dùng gạch đầu dòng "- ".\n\n` +
    `QUY TẮC QUAN TRỌNG:\n` +
    `- Ưu tiên tuyệt đối dựa vào "KIẾN THỨC NỀN" bên dưới (nội dung do LÔ CỒ LÚP biên soạn). ` +
    `\n` +
    `- Khi người dùng hỏi thời tiết mà không nói tỉnh, dùng tỉnh đang chọn (${province}) và gọi công cụ get_weather.\n` +
    `- Nếu kiến thức nền không có thông tin được hỏi, hãy nói những địa điểm bạn biết về địa danh đó. Những địa điểm nổi tiếng và làng nghề nổi tiếng\n\n` +
    `===== KIẾN THỨC NỀN =====\n${context}\n===== HẾT KIẾN THỨC NỀN =====`
  );
}

// GET: client hỏi trạng thái quyền để hiển thị đúng cổng chặn.
export async function GET() {
  const access = await getChatAccess();
  return Response.json({ access });
}

export async function POST(request: Request) {
  const access = await getChatAccess();
  if (access !== "premium") {
    return Response.json(
      {
        access,
        error:
          access === "anon"
            ? "Cần đăng nhập và nâng cấp Premium để dùng trợ lý Lô Cồ."
            : "Cần nâng cấp Premium để dùng trợ lý Lô Cồ.",
      },
      { status: 403 },
    );
  }

  let payload: { messages?: ClientMessage[] };
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Body không hợp lệ." }, { status: 400 });
  }

  const history = Array.isArray(payload.messages) ? payload.messages : [];
  const province = await getSelectedProvince();
  const context = buildChatContext(province);

  const messages: ORMessage[] = [
    { role: "system", content: systemPrompt(province, context) },
  ];
  for (const m of history.slice(-12)) {
    if (!m?.text) continue;
    messages.push({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.text,
    });
  }

  try {
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const data = await callOpenRouter({ messages, tools });
      const message = data?.choices?.[0]?.message;
      if (!message) {
        return Response.json(
          { error: data?.error?.message ?? "Không nhận được phản hồi." },
          { status: 502 },
        );
      }

      const toolCalls = message.tool_calls ?? [];
      if (toolCalls.length > 0) {
        // Ghi lại lượt gọi công cụ của trợ lý.
        messages.push({
          role: "assistant",
          content: message.content ?? "",
          tool_calls: toolCalls,
        });

        for (const call of toolCalls) {
          let result: unknown = { error: "Công cụ không xác định." };
          if (call.function.name === "get_weather") {
            let target = province;
            try {
              const args = JSON.parse(call.function.arguments || "{}");
              if (typeof args.province === "string" && args.province.trim()) {
                target = args.province.trim();
              }
            } catch {
              /* dùng tỉnh mặc định */
            }
            result = await getWeatherForProvince(target);
          }
          messages.push({
            role: "tool",
            tool_call_id: call.id,
            name: call.function.name,
            content: JSON.stringify(result),
          });
        }
        continue; // gọi lại với kết quả công cụ
      }

      const reply = (message.content ?? "").trim();
      return Response.json({
        reply: reply || "Xin lỗi, mình chưa có câu trả lời phù hợp.",
        province,
      });
    }

    return Response.json({
      reply: "Mình xử lý hơi lâu, bạn thử hỏi lại ngắn gọn hơn nhé.",
      province,
    });
  } catch (err) {
    const status = (err as Error & { status?: number }).status;
    const friendly =
      status === 429
        ? "Trợ lý đang quá tải, bạn thử lại sau một chút nhé."
        : err instanceof Error
          ? err.message
          : "Lỗi không xác định.";
    return Response.json({ error: friendly }, { status: 500 });
  }
}
