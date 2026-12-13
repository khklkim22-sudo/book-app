import Image from "next/image"
import { BookIcon } from "lucide-react"
import { cn } from "cn"

// 책 표지. 크기는 className으로 (예: 책 카드 "w-13 h-18.5" = 52×74, UI.md 5장)
// 표지가 없으면 회색(track) 상자 + 책 아이콘 (UI.md Q8)
function BookCover({
  src,
  title,
  width,
  height,
  className,
}: {
  src: string | null
  title: string
  /** 화면에 보일 크기(px). 이미지 비율을 잡는 데 쓴다 */
  width: number
  height: number
  className?: string
}) {
  const box = cn("shrink-0 overflow-hidden bg-track", className)

  if (!src) {
    return (
      <div className={cn(box, "flex items-center justify-center")} role="img" aria-label={`${title} 표지 없음`}>
        <BookIcon className="size-6 text-text-sub" aria-hidden />
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={`${title} 표지`}
      width={width}
      height={height}
      // 카카오 표지는 이미 작은 크기라 Next.js 이미지 변환을 쓰지 않는다(Vercel 무료 사용량 절약)
      unoptimized
      className={cn(box, "object-cover")}
    />
  )
}

export { BookCover }
