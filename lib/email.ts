import "server-only";

type BookingEmail = {
  to: string;
  name: string;
  placeName: string;
  guests: number;
  start: string;
  end: string;
  note?: string;
};

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bookingHtml(o: BookingEmail): string {
  const row = (label: string, val: string) =>
    `<tr><td style="padding:6px 0;color:#5c5a55;width:130px">${label}</td><td style="padding:6px 0;color:#252525;font-weight:600">${val}</td></tr>`;
  return `<!doctype html><html lang="vi"><body style="margin:0;background:#fafafa;font-family:'Segoe UI',Arial,sans-serif;color:#252525">
  <div style="max-width:560px;margin:0 auto;padding:28px 20px">
    <div style="background:#6f1926;color:#fff8c4;border-radius:16px;padding:22px 24px">
      <div style="font-size:13px;letter-spacing:2px;opacity:.85">LÔ CỒ LÚP</div>
      <h1 style="margin:6px 0 0;font-size:22px;color:#fff">Đã nhận yêu cầu trải nghiệm của bạn!</h1>
    </div>
    <div style="background:#fff;border:1px solid #eee;border-top:none;border-radius:0 0 16px 16px;padding:24px">
      <p style="margin:0 0 14px;line-height:1.6">Chào <strong>${esc(o.name)}</strong>,</p>
      <p style="margin:0 0 18px;line-height:1.6">
        LÔ CỒ LÚP đã nắm được thông tin đăng ký trải nghiệm tại
        <strong>${esc(o.placeName)}</strong>. Đội ngũ của chúng mình sẽ liên hệ với bạn
        trong thời gian sớm nhất để trao đổi lịch trình và chi phí cụ thể.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:0 0 18px">
        ${row("Điểm đến", esc(o.placeName))}
        ${row("Số người", String(o.guests))}
        ${row("Thời gian", `${esc(o.start)} → ${esc(o.end)}`)}
        ${o.note ? row("Lời nhắn", esc(o.note)) : ""}
      </table>
      <p style="margin:0 0 6px;line-height:1.6;color:#5c5a55;font-size:13px">
        Đây là email xác nhận đã tiếp nhận yêu cầu, <strong>chưa phải xác nhận đặt chỗ</strong>.
        Lịch và chi phí sẽ được thống nhất khi chúng mình liên hệ lại.
      </p>
      <p style="margin:18px 0 0;line-height:1.6">Hẹn gặp bạn trên những nẻo đường quê hương,<br/><strong>LÔ CỒ LÚP</strong></p>
    </div>
  </div></body></html>`;
}

/**
 * Gửi email xác nhận đã tiếp nhận yêu cầu trải nghiệm (qua Resend).
 * Trả về false (không ném lỗi) nếu chưa cấu hình hoặc gửi thất bại,
 * để không làm hỏng việc đã lưu yêu cầu.
 */
export async function sendBookingConfirmation(o: BookingEmail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("RESEND_API_KEY chưa cấu hình — bỏ qua email xác nhận.");
    return false;
  }
  const from = process.env.EMAIL_FROM || "LocoLup <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [o.to],
        subject: `LÔ CỒ LÚP đã nhận yêu cầu trải nghiệm tại ${o.placeName}`,
        html: bookingHtml(o),
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("Gửi email xác nhận thất bại:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("Lỗi khi gửi email xác nhận:", err);
    return false;
  }
}
