import type { Metadata } from "next";
import { display, purenotes, falcons } from "./font";
import "./globals.css";
import "./components/journey.css";
import ChatBubble from "./components/chat-bubble";

export const metadata: Metadata = {
  title: "LÔ CỒ LÚP — Trời ban kỳ cảnh, Đất khắc tên miền",
  description:
    "Khám phá cảnh sắc, ký ức văn hoá và những câu chuyện địa phương trên khắp Việt Nam.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${display.variable} ${purenotes.variable} ${falcons.variable}`}
    >
      <body suppressHydrationWarning>
        {children}
        <ChatBubble />
      </body>
    </html>
  );
}
