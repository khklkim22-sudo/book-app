"use client";

import { useSyncExternalStore } from "react";

// 따라 하기(PRD F20) 지금 단계: 이 브라우저 탭에만 기억한다(sessionStorage).
// 앱을 닫았다 열면 사라지고, 홈에서 데이터로 판단해 다시 시작한다
const KEY = "book-app:tour";
const EVENT = "book-app:tour-change";

/** step: 지금 단계(1부터) / dismissed: 이 탭에서 끝냄·건너뜀(다시 자동 시작하지 않음) */
export type TourState = { step: number } | { dismissed: true };

let cachedRaw: string | null = null;
let cachedState: TourState | null = null;

function read(): TourState | null {
  const raw = sessionStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedState = raw ? (JSON.parse(raw) as TourState) : null;
    } catch {
      cachedState = null;
    }
  }
  return cachedState;
}

function write(state: TourState) {
  sessionStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/** 따라 하는 중이면 지금 단계, 아니면 null */
export function useTourStep(): number | null {
  const state = useSyncExternalStore(subscribe, read, () => null);
  return state && "step" in state ? state.step : null;
}

/** 지금 단계가 step일 때만 next로 넘긴다(다른 화면에서 같은 동작을 해도 엉뚱하게 넘어가지 않게) */
export function advanceTour(from: number, next: number) {
  const state = read();
  if (state && "step" in state && state.step === from) write({ step: next });
}

/** 이 탭에서 처음이면 따라 하기를 step부터 시작한다. 이미 하는 중이거나 끝냈으면 그대로 */
export function startTourIfNew(step: number) {
  if (read() === null) write({ step });
}

/** 따라 하기를 끝낸다(건너뛰기·끝). 이 탭에서는 다시 자동으로 시작하지 않는다 */
export function dismissTour() {
  write({ dismissed: true });
}
