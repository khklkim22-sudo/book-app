import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

// UI.md 3장: Noto Sans KR, 굵기 400 / 500 / 700
const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "독서 기록",
  description: "읽은 책과 밑줄 문장을 기록하는 앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {/* UI.md 1장: PC에서는 가운데 정렬, 최대 폭 480px */}
        <div className="mx-auto flex w-full max-w-app flex-1 flex-col">{children}</div>
        <Toaster />
      </body>
    </html>
  );
}
