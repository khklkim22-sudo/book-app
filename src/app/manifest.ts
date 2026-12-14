// 웹 앱 매니페스트: 휴대폰 '홈 화면에 추가' 때 쓰는 앱 정보. 주소는 /manifest.webmanifest
// 아이콘은 scripts/make-icons.mjs로 만든 public/icons/ 파일
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "독서 기록",
    short_name: "독서 기록",
    description: "읽은 책과 밑줄 문장을 기록하는 앱",
    start_url: "/",
    scope: "/",
    display: "standalone", // 주소창 없이 앱처럼 열림
    orientation: "portrait",
    background_color: "#F7F5F0", // UI.md bg: 앱이 열리는 동안 보이는 바탕
    theme_color: "#F7F5F0", // UI.md bg: 상단 상태바 색(화면 배경과 이어져 보이게, layout.tsx viewport와 같게)
    lang: "ko",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
