// 홈 화면 아이콘(PNG)을 만드는 스크립트. 아이콘 모양·색을 바꿀 때만 실행한다.
// 실행: node scripts/make-icons.mjs → public/icons/ 에 PNG 3개 생성
// sharp는 Next.js가 함께 설치하는 이미지 도구라 따로 추가하지 않았다.
import { mkdirSync } from "node:fs";
import sharp from "sharp";

// UI.md 2장 색: primary(바탕), surface(아이콘 선)
const PRIMARY = "#0F6E56";
const SURFACE = "#FFFFFF";

// lucide-react 'book-open' 아이콘 선 (24×24 기준)
const BOOK_OPEN = [
  "M12 5v16",
  "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
];

// 바탕은 꽉 채운 사각형(휴대폰이 알아서 둥글게 자름).
// 책은 가운데 50% 크기: 안드로이드가 동그랗게 잘라도 잘리지 않는 크기
function svg(size) {
  const iconSize = size * 0.5;
  const scale = iconSize / 24;
  const offset = (size - iconSize) / 2;
  const paths = BOOK_OPEN.map((d) => `<path d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${PRIMARY}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})" fill="none" stroke="${SURFACE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</g>
</svg>`;
}

mkdirSync("public/icons", { recursive: true });
const files = [
  ["public/icons/icon-192.png", 192], // 안드로이드 홈 화면
  ["public/icons/icon-512.png", 512], // 안드로이드 시작 화면
  ["public/icons/apple-icon-180.png", 180], // 아이폰 홈 화면
];
for (const [file, size] of files) {
  await sharp(Buffer.from(svg(size))).png().toFile(file);
  console.log("만듦:", file);
}
