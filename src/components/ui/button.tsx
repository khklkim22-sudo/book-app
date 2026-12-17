import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Loader2Icon } from "lucide-react"

// UI.md 5장 버튼
// variant: primary(주 버튼) · secondary(보조) · text(텍스트) · danger(위험, 글자만) · danger-outline(위험, 보조 버튼 테두리 + danger 글자, 내 정보 기록 초기화·계정 삭제) · danger-solid(확인창 확인)
// size: default(48px) · lg(52px, 하단 고정 버튼) · text(텍스트 버튼, 누르는 영역 44px) · icon(아이콘만 44×44, 바코드 스캔·보내기만, aria-label 필수)
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-body font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        secondary: "border-border bg-surface text-text hover:bg-bg active:bg-track",
        text: "bg-transparent text-text hover:bg-track/60 active:bg-track",
        danger: "bg-transparent text-danger hover:bg-danger/5 active:bg-danger/10",
        "danger-outline": "border-border bg-surface text-danger hover:bg-danger/5 active:bg-danger/10",
        "danger-solid": "bg-danger text-surface hover:bg-danger/90 active:bg-danger/80",
      },
      size: {
        default: "h-12 px-4",
        lg: "h-13 px-4",
        text: "h-11 px-2",
        icon: "size-11 p-0 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** 처리 중이면 로딩 표시를 보여 주고 다시 누를 수 없게 한다 */
    loading?: boolean
  }

function Button({
  className,
  variant = "primary",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2Icon className="animate-spin" aria-hidden />}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
