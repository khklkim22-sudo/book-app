"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BarcodeDetector as LibraryDetector, BarcodeFormat } from "barcode-detector/ponyfill";

import { Card } from "@/components/card";
import { ErrorState, LoadingState, Skeleton } from "@/components/screen-states";
import { BackTopBar } from "@/components/top-bar";
import { buttonVariants } from "@/components/ui/button";

// 바코드 스캔 화면 내용 (PRD F8, DECISIONS 2026-12-15)
// 카메라 화면은 이 휴대폰 안에서만 읽고, 저장하거나 서버로 보내지 않는다.

/** 책 바코드(ISBN)인지 볼 수 있게 함께 읽는 바코드 종류. 책이 아닌 바코드면 안내 문구를 보여 준다 */
const FORMATS: BarcodeFormat[] = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"];

/** 바코드를 읽는 간격(ms). 너무 자주 읽으면 휴대폰이 뜨거워진다 */
const SCAN_INTERVAL = 200;

/** 책 ISBN 바코드: 978·979로 시작하는 13자리 숫자 */
function isBookIsbn(value: string): boolean {
  return /^97[89]\d{10}$/.test(value);
}

type Detector = Pick<LibraryDetector, "detect">;

// 휴대폰에 바코드 읽기 기능이 있으면(안드로이드 크롬) 그것을 쓰고,
// 없으면(아이폰 사파리 등) 라이브러리를 그때 불러온다. 라이브러리는 처음 쓸 때 읽기 파일(약 1MB)을 받는다
async function createDetector(): Promise<Detector> {
  const Native = (globalThis as { BarcodeDetector?: typeof LibraryDetector }).BarcodeDetector;
  if (Native) {
    try {
      const supported = await Native.getSupportedFormats();
      if (supported.includes("ean_13")) {
        return new Native({ formats: FORMATS.filter((f) => supported.includes(f)) });
      }
    } catch {
      // 휴대폰 기능이 고장 나 있으면 라이브러리로 넘어간다
    }
  }
  const { BarcodeDetector } = await import("barcode-detector/ponyfill");
  const detector = new BarcodeDetector({ formats: FORMATS });
  // 빈 그림을 한 번 읽혀 읽기 파일을 미리 받는다. 받지 못하면 여기서 실패로 알려 준다
  await detector.detect(new ImageData(1, 1));
  return detector;
}

// 카메라를 켜지 못한 이유를 쉬운 말로
function cameraErrorMessage(e: unknown): string {
  const name = e instanceof DOMException ? e.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "카메라 사용을 허락하지 않았어요. 브라우저 설정에서 이 사이트의 카메라를 허용해 주세요.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "카메라를 찾을 수 없어요.";
    case "NotReadableError":
    case "AbortError":
      return "다른 앱이 카메라를 쓰고 있어요. 그 앱을 닫고 다시 시도해 주세요.";
    default:
      return "카메라를 켜지 못했어요. 잠시 후 다시 시도해 주세요.";
  }
}

type ScanState =
  | { kind: "starting" } // 카메라 켜는 중
  | { kind: "scanning" } // 바코드 찾는 중
  | { kind: "found" } // 책 바코드를 읽음 → 책 검색 화면으로 가는 중
  | { kind: "error"; message: string };

export function Scanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScanState>({ kind: "starting" });
  const [notBook, setNotBook] = useState(false);
  // [다시 시도]를 누르면 1 늘려 카메라를 다시 켠다
  const [attempt, setAttempt] = useState(0);
  // 앱을 내리거나 다른 탭으로 가면 카메라를 끄고, 돌아오면 다시 켠다
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVisibilityChange = () => {
      const nowHidden = document.visibilityState === "hidden";
      setHidden(nowHidden);
      if (!nowHidden) setState((s) => (s.kind === "error" ? s : { kind: "starting" }));
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (hidden) return;

    let stopped = false;
    let stream: MediaStream | null = null;
    let scanTimer: number | undefined;
    let notBookTimer: number | undefined;

    const stopCamera = () => {
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };

    async function start() {
      // https가 아닌 주소(예: 휴대폰에서 192.168.… 주소)에서는 브라우저가 카메라를 막는다
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("이 브라우저에서는 카메라를 쓸 수 없어요.");
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } }, // 뒤 카메라(없으면 있는 카메라)
          audio: false,
        });
      } catch (e) {
        throw new Error(cameraErrorMessage(e));
      }
      if (stopped) return stopCamera();

      const video = videoRef.current;
      if (!video) return stopCamera();
      video.srcObject = stream;
      await video.play();

      let detector: Detector;
      try {
        detector = await createDetector();
      } catch {
        throw new Error("바코드를 읽을 준비를 하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.");
      }
      if (stopped) return;
      setState({ kind: "scanning" });

      const scan = async () => {
        if (stopped) return;
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          try {
            const codes = await detector.detect(video);
            if (stopped) return;
            const isbn = codes.map((c) => c.rawValue).find(isBookIsbn);
            if (isbn) {
              stopped = true;
              stopCamera();
              setState({ kind: "found" });
              // 바꿔 열기: 책 검색 화면에서 뒤로 가면 스캔 전 화면으로
              router.replace(`/library/search?q=${isbn}`);
              return;
            }
            if (codes.length > 0) {
              setNotBook(true);
              window.clearTimeout(notBookTimer);
              notBookTimer = window.setTimeout(() => setNotBook(false), 3000);
            }
          } catch {
            // 한 장면을 못 읽어도 다음 장면에서 다시 읽는다
          }
        }
        scanTimer = window.setTimeout(scan, SCAN_INTERVAL);
      };
      void scan();
    }

    start().catch((e: unknown) => {
      stopCamera();
      if (stopped) return;
      const message = e instanceof Error ? e.message : "카메라를 켜지 못했어요. 잠시 후 다시 시도해 주세요.";
      setState({ kind: "error", message });
    });

    // 화면을 떠나면 카메라를 끈다
    return () => {
      stopped = true;
      window.clearTimeout(scanTimer);
      window.clearTimeout(notBookTimer);
      stopCamera();
    };
  }, [hidden, attempt, router]);

  // 들어온 화면으로 돌아간다. 이 화면에서 앱을 처음 열었으면 서재로
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/library");
  };

  const retry = () => {
    setState({ kind: "starting" });
    setNotBook(false);
    setAttempt((a) => a + 1);
  };

  return (
    <>
      <BackTopBar onBack={goBack} backLabel="뒤로" title="바코드 스캔" />

      {state.kind === "error" ? (
        <Card>
          <ErrorState
            title="카메라를 켜지 못했어요"
            message={state.message}
            onRetry={retry}
            extraAction={
              <Link href="/library/search" className={buttonVariants({ variant: "secondary" })}>
                제목으로 검색
              </Link>
            }
          />
        </Card>
      ) : (
        <>
          <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg bg-track">
            <video
              ref={videoRef}
              muted
              playsInline
              aria-label="카메라 화면"
              className="absolute inset-0 size-full object-cover"
            />
            {state.kind === "starting" ? (
              <LoadingState className="absolute inset-0">
                <Skeleton className="size-full rounded-none" />
              </LoadingState>
            ) : (
              // 안내 네모: 바깥은 확인창 뒤 가림과 같은 text 색 40%로 어둡게 (UI.md 4장)
              <div
                aria-hidden
                className="absolute top-1/2 left-1/2 h-1/4 w-3/4 -translate-1/2 rounded-lg border-2 border-surface"
                style={{ boxShadow: "0 0 0 100vmax color-mix(in srgb, var(--color-text) 40%, transparent)" }}
              />
            )}
          </div>

          <p aria-live="polite" className="text-center text-body text-text-sub">
            {state.kind === "found"
              ? "책 바코드를 읽었어요. 책을 찾고 있어요…"
              : notBook
                ? "책 바코드가 아니에요. 책 뒷면의 ISBN 바코드를 비춰 주세요."
                : "책 뒷면의 바코드를 네모 안에 맞춰 주세요."}
          </p>
        </>
      )}
    </>
  );
}
