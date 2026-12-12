"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loader2Icon } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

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

export function LoginButtons() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("error") ? "로그인하지 못했어요. 잠시 후 다시 시도해 주세요." : "",
  );

  async function signInWithKakao() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // 성공하면 카카오 화면으로 이동하므로 여기까지 오면 실패한 것
    if (error) {
      setLoading(false);
      setError("카카오 로그인 화면을 열지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.");
    }
  }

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
        onClick={signInWithKakao}
        disabled={loading}
        aria-busy={loading || undefined}
        className="flex h-12 items-center justify-center gap-2 rounded-lg bg-kakao text-body font-medium text-kakao-text transition-opacity active:opacity-80 disabled:opacity-60"
      >
        {loading ? <Loader2Icon className="size-5 animate-spin" aria-hidden /> : <KakaoSymbol />}
        카카오 로그인
      </button>
    </div>
  );
}
