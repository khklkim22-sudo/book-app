"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loader2Icon } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Provider = "kakao" | "google";

const PROVIDER_NAME: Record<Provider, string> = { kakao: "카카오", google: "구글" };

// 카카오 공식 심볼(말풍선)
function KakaoSymbol() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="currentColor"
        d="M12 3C6.48 3 2 6.58 2 11c0 2.82 1.86 5.3 4.66 6.72l-.95 3.48c-.08.3.26.54.52.37l4.15-2.75c.53.07 1.07.11 1.62.11 5.52 0 10-3.58 10-8S17.52 3 12 3z"
      />
    </svg>
  );
}

// 구글 공식 'G' 로고(4색은 구글 브랜드 가이드 그대로)
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function LoginButtons() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<Provider | null>(null);
  const [error, setError] = useState(
    searchParams.get("error") ? "로그인하지 못했어요. 잠시 후 다시 시도해 주세요." : "",
  );

  async function signIn(provider: Provider) {
    setLoading(provider);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // 성공하면 카카오·구글 화면으로 이동하므로 여기까지 오면 실패한 것
    if (error) {
      setLoading(null);
      setError(
        `${PROVIDER_NAME[provider]} 로그인 화면을 열지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.`,
      );
    }
  }

  const busy = loading !== null;

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-center text-sub text-danger">
          {error}
        </p>
      )}
      {/* 카카오 로그인 버튼 디자인 가이드: 노랑 바탕, 검은 심볼, 85% 검은 글자 */}
      <button
        type="button"
        onClick={() => signIn("kakao")}
        disabled={busy}
        aria-busy={loading === "kakao" || undefined}
        className="flex h-12 items-center justify-center gap-2 rounded-lg bg-kakao text-body font-medium text-kakao-text transition-opacity active:opacity-80 disabled:opacity-60"
      >
        {loading === "kakao" ? (
          <Loader2Icon className="size-5 animate-spin" aria-hidden />
        ) : (
          <KakaoSymbol />
        )}
        카카오 로그인
      </button>
      {/* 구글 로그인 버튼 브랜드 가이드: 흰 바탕, 회색 테두리, 4색 G 로고 */}
      <button
        type="button"
        onClick={() => signIn("google")}
        disabled={busy}
        aria-busy={loading === "google" || undefined}
        className="flex h-12 items-center justify-center gap-2 rounded-lg border border-google-border bg-surface text-body font-medium text-google-text transition-colors active:bg-bg disabled:opacity-60"
      >
        {loading === "google" ? (
          <Loader2Icon className="size-5 animate-spin" aria-hidden />
        ) : (
          <GoogleLogo />
        )}
        Google 계정으로 로그인
      </button>
    </div>
  );
}
