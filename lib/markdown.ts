// Chuyển 1 chuỗi markdown (người viết dán vào) -> HTML.
// Hỗ trợ: đoạn cách nhau 1 dòng trống, **đậm**, *nghiêng*, ## tiểu đề,
// - gạch đầu dòng. Nội dung lấy từ JSON của mình nên an toàn để render.
export function mdToHtml(md: string): string {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (t: string) => esc(t)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  return md.trim().split(/\n\s*\n/).map((raw) => {
    const block = raw.trim();
    if (!block) return "";
    if (block.startsWith("## ")) return `<h4>${inline(block.slice(3))}</h4>`;
    if (block.startsWith("### ")) return `<h5>${inline(block.slice(4))}</h5>`;
    if (/^[-*] /.test(block)) {
      const items = block.split(/\n/).map((l) => l.replace(/^[-*] /, "").trim()).filter(Boolean);
      return `<ul>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</ul>`;
    }
    return `<p>${inline(block).replace(/\n/g, "<br/>")}</p>`;
  }).join("");
}
