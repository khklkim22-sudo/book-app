"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PointerIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { callAction } from "@/lib/call-action";

import { finishTour } from "./actions";
import { advanceTour, dismissTour, useTourStep } from "./tour-store";
import { TOUR_END, TOUR_STEPS, TOUR_TOTAL, type TourStepDef } from "./tour-steps";

// 따라 하기 층 (PRD F20, UI.md 5장 '따라 하기'): 화면 전체를 어둡게 덮고 지금 누를 곳만 밝게 뚫는다.
// 손가락이 그곳으로 움직여 누르는 동작을 되풀이하고, 말풍선으로 할 일을 알려 준다. 오른쪽 위에 [건너뛰기].
// 모든 화면 위에 한 번만 둔다(app/layout.tsx). 따라 하는 중이 아니거나 이 단계 화면이 아니면 아무것도 그리지 않는다
export function TourLayer() {
  return (
    <Suspense fallback={null}>
      <CurrentTourLayer />
    </Suspense>
  );
}

function CurrentTourLayer() {
  const step = useTourStep();
  const pathname = usePathname();
  const def = step !== null ? TOUR_STEPS[step] : undefined;

  // 주소가 바뀌면 다음 단계로 (예: 1단계 [책 검색]을 눌러 책 검색 화면으로)
  useEffect(() => {
    if (step !== null && def?.nextOnPath === pathname) advanceTour(step, step + 1);
  }, [step, def, pathname]);

  // 끝 말풍선: 저장 뒤 열리는 화면에서 보인다(기록 추가 화면이 바뀌기 전에 잠깐 겹쳐 보이지 않게)
  if (step === TOUR_END) return pathname === "/notes/new" ? null : <TourEndView />;
  if (step === null || !def || !matchesPath(def.path, pathname)) return null;
  return <TourStepView key={step} step={step} def={def} />;
}

function matchesPath(path: TourStepDef["path"], pathname: string) {
  return Array.isArray(path) ? path.includes(pathname) : path === pathname;
}

// 끝내기·건너뛰기: 따라 하기를 바로 닫고, 끝낸 시각을 저장한다(profiles.tour_done_at).
// 저장에 실패하면 알림만 띄운다(다음에 홈에 오면 다시 시작될 수 있음, PRD F20 상태)
async function saveTourDone(): Promise<boolean> {
  dismissTour();
  lastFinger = null;
  const result = await callAction(finishTour());
  if ("error" in result) {
    toast.error("잠시 후 다시 시도해 주세요");
    return false;
  }
  return true;
}

function skipTour() {
  void saveTourDone();
}

type Rect = { top: number; left: number; width: number; height: number; radius: number };

const HOLE_PAD = 4; // 뚫린 곳은 부품 둘레 4px 바깥까지
const FINGER = 32; // 손가락 아이콘 크기
const GAP = 12; // 말풍선과의 간격

// 손가락이 마지막으로 있던 자리. 다음 단계에서 여기서부터 움직여 간다(화면을 옮겨도 이어지게 모듈에 기억)
let lastFinger: { top: number; left: number } | null = null;

function TourStepView({ step, def }: { step: number; def: TourStepDef }) {
  const rect = useTargetRect(def.target);

  // 다음 단계 부품이 나타나면 넘어간다 (예: 2단계 검색 결과의 [담기])
  useEffect(() => {
    if (!def.nextOnTarget) return;
    const name = def.nextOnTarget;
    const id = window.setInterval(() => {
      if (document.querySelector(`[data-tour="${name}"]`)) advanceTour(step, step + 1);
    }, 200);
    return () => window.clearInterval(id);
  }, [step, def]);

  // [다음] 버튼이 있는 단계(5단계 밑줄 문장): 입력 칸에 글자가 있는지 지켜보고,
  // 한 글자 이상 쓴 뒤 칸 밖을 누르면(칸에서 벗어나면) 다음 단계로
  const [hasText, setHasText] = useState(false);
  useEffect(() => {
    if (!def.nextButton) return;
    const selector = `[data-tour="${def.target}"]`;
    const valueOf = (target: EventTarget | null) =>
      target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement
        ? target.matches(selector)
          ? target.value.trim()
          : null
        : null;
    function onInput(e: Event) {
      const value = valueOf(e.target);
      if (value !== null) setHasText(value.length > 0);
    }
    function onLeave(e: Event) {
      if (valueOf(e.target)) advanceTour(step, step + 1);
    }
    document.addEventListener("input", onInput);
    document.addEventListener("focusout", onLeave);
    return () => {
      document.removeEventListener("input", onInput);
      document.removeEventListener("focusout", onLeave);
    };
  }, [step, def]);

  // 밝게 뚫을 곳이 아직 없으면(불러오는 중) 가림 없이 기다린다
  if (!rect) return null;
  return (
    <TourOverlay
      step={step}
      text={def.text}
      rect={rect}
      next={def.nextButton ? { enabled: hasText, onClick: () => advanceTour(step, step + 1) } : undefined}
    />
  );
}

function TourOverlay({
  step,
  text,
  rect,
  next,
}: {
  step: number;
  text: string;
  rect: Rect;
  /** 말풍선 오른쪽 아래 [다음] (5단계만) */
  next?: { enabled: boolean; onClick: () => void };
}) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubbleHeight, setBubbleHeight] = useState(0);
  const [nudging, setNudging] = useState(false);
  // 처음 한 프레임은 앞 단계 자리(처음이면 조금 아래)에 그리고, 다음 프레임에 새 자리로 옮겨 움직이게 한다
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setArrived(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    setBubbleHeight(bubbleRef.current?.offsetHeight ?? 0);
  }, [text]);

  // 뚫린 곳(부품 + 둘레 4px)
  const hole = {
    top: rect.top - HOLE_PAD,
    left: rect.left - HOLE_PAD,
    width: rect.width + HOLE_PAD * 2,
    height: rect.height + HOLE_PAD * 2,
  };
  const holeBottom = hole.top + hole.height;

  // 손가락: 손끝이 뚫린 곳 가운데 아래쪽에 닿게(누를 곳의 글자를 가리지 않게).
  // lucide pointer의 손끝은 아이콘 왼쪽에서 약 40%, 맨 위
  const fingerLeft = rect.left + rect.width / 2 - FINGER * 0.4;
  const fingerTop = holeBottom - 8 + (nudging ? 16 : 0);
  const fingerPos = arrived ? { top: fingerTop, left: fingerLeft } : (lastFinger ?? { top: fingerTop + 80, left: fingerLeft });
  useEffect(() => {
    if (arrived) lastFinger = { top: fingerTop, left: fingerLeft };
  }, [arrived, fingerTop, fingerLeft]);

  // 말풍선: 손가락 아래 12px. 아래 자리가 모자라면 뚫린 곳 위 12px
  const belowTop = holeBottom - 8 + FINGER + GAP;
  const fitsBelow = belowTop + bubbleHeight + GAP <= window.innerHeight;
  const bubbleTop = fitsBelow ? belowTop : Math.max(GAP, hole.top - GAP - bubbleHeight);

  // 어두운 곳을 누르면 아무 일도 없고, 손가락이 한 번 더 움직여 알려 준다
  function nudge() {
    setNudging(true);
    window.setTimeout(() => setNudging(false), 200);
  }

  // 어두운 곳 4조각(뚫린 곳의 위·아래·왼쪽·오른쪽): 누르기를 막는다. 색은 뚫린 곳 그림자가 칠한다
  const blockers = [
    { top: 0, left: 0, right: 0, height: Math.max(0, hole.top) },
    { top: holeBottom, left: 0, right: 0, bottom: 0 },
    { top: hole.top, left: 0, width: Math.max(0, hole.left), height: hole.height },
    { top: hole.top, left: hole.left + hole.width, right: 0, height: hole.height },
  ];

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {blockers.map((style, i) => (
        <div key={i} aria-hidden className="pointer-events-auto fixed" style={style} onClick={nudge} />
      ))}

      {/* 뚫린 곳: 둘레 surface 2px 테두리, 바깥은 큰 그림자로 text 40% 가림(확인창 가림과 같은 값) */}
      <div
        aria-hidden
        className="fixed outline-2 outline-surface transition-all duration-300 motion-reduce:transition-none"
        style={{
          ...hole,
          borderRadius: rect.radius + HOLE_PAD,
          boxShadow: "0 0 0 9999px color-mix(in srgb, var(--color-text) 40%, transparent)",
        }}
      />

      {/* 손가락: 앞 단계 자리에서 0.6초 동안 움직이고, 도착하면 1.2초마다 눌렀다 뗀다 */}
      <div
        aria-hidden
        className="fixed transition-[top,left] duration-600 ease-out motion-reduce:transition-none"
        style={fingerPos}
      >
        <PointerIcon
          className="size-8 origin-top-left animate-tour-tap fill-surface text-text motion-reduce:animate-none"
          strokeWidth={1.5}
        />
      </div>

      {/* 말풍선과 [건너뛰기]: 앱 폭(최대 480px) 안에서 좌우 20px */}
      <div className="fixed inset-x-0 top-0 mx-auto max-w-app px-5">
        <div className="flex justify-end pt-3">
          <button
            type="button"
            onClick={skipTour}
            className="pointer-events-auto h-11 px-2 text-sub text-surface"
          >
            건너뛰기
          </button>
        </div>
      </div>
      <div className="fixed inset-x-0 mx-auto max-w-app px-5" style={{ top: bubbleTop }}>
        <div
          ref={bubbleRef}
          role="status"
          className="pointer-events-auto flex flex-col gap-1 rounded-lg bg-surface p-4"
        >
          <p className="text-sub text-text-sub">
            {step} / {TOUR_TOTAL}
          </p>
          <p className="text-body text-text">{text}</p>
          {next && (
            <Button
              type="button"
              variant="text"
              size="text"
              className="-mr-2 self-end font-bold text-primary"
              disabled={!next.enabled}
              onClick={next.onClick}
            >
              다음
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// 끝 말풍선 (UI.md 5장 '따라 하기' 끝 말풍선): 뚫린 곳 없이 가림 + 화면 가운데 말풍선.
// [시작하기]를 누르면 끝낸 시각을 저장하고 홈으로 간다. 저장에 실패하면 닫고 알림만(지금 화면 그대로)
function TourEndView() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    if (await saveTourDone()) router.push("/");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center"
      style={{ background: "color-mix(in srgb, var(--color-text) 40%, transparent)" }}
    >
      <div className="mx-auto w-full max-w-app px-5">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-end-title"
          className="flex flex-col gap-1 rounded-lg bg-surface p-4"
        >
          <h2 id="tour-end-title" className="text-subtitle text-text">
            첫 기록을 남겼어요!
          </h2>
          <p className="text-body text-text-sub">매일 한 줄씩 쌓아 보세요.</p>
          <Button type="button" className="mt-3 w-full" loading={pending} onClick={start}>
            시작하기
          </Button>
        </div>
      </div>
    </div>
  );
}

// 밝게 뚫을 부품의 화면 위치. 처음 찾으면 화면 가운데로 굴려 보이게 하고,
// 스크롤·화면 크기·내용이 바뀌어도 따라가도록 매 프레임 확인한다(바뀐 때만 다시 그림)
function useTargetRect(name: string): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null);

  useEffect(() => {
    let frame = 0;
    let scrolled = false;
    let last = "";

    function tick() {
      const el = document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
      if (el) {
        if (!scrolled) {
          scrolled = true;
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        }
        const r = el.getBoundingClientRect();
        const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        const key = `${r.top},${r.left},${r.width},${r.height},${radius}`;
        if (key !== last) {
          last = key;
          setRect({ top: r.top, left: r.left, width: r.width, height: r.height, radius });
        }
      } else if (last !== "none") {
        last = "none";
        setRect(null);
      }
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [name]);

  return rect;
}
