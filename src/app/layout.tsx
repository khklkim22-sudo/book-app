import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { TourLayer } from "@/components/tour/tour-layer";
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
  // 아이폰 '홈 화면에 추가' 설정: 홈 화면 이름, 주소창 없이 열기, 아이콘
  appleWebApp: {
    capable: true,
    title: "독서 기록",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icons/apple-icon-180.png",
  },
};

// 휴대폰 상단 상태바 색 (UI.md bg와 같게: 화면 배경과 이어져 보이게)
export const viewport: Viewport = {
  themeColor: "#F7F5F0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {/* UI.md 1장: PC에서는 가운데 정렬, 최대 폭 480px */}
        <div className="mx-auto flex w-full max-w-app flex-1 flex-col">{children}</div>
        <Toaster />
        {/* 따라 하기(PRD F20): 따라 하는 중일 때만 화면 위에 겹친다 */}
        <TourLayer />
      </body>
    </html>
  );
}
