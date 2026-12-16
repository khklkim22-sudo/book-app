import type { Metadata } from "next";
import { Suspense } from "react";

import { CONTACT_EMAIL, OPERATOR_NAME, PRIVACY_EFFECTIVE_DATE } from "@/lib/app-info";
import { createClient } from "@/lib/supabase/server";

import { PrivacyBackBar } from "./privacy-back-bar";

export const metadata: Metadata = { title: "개인정보 처리방침 · 독서 기록" };

// 개인정보 처리방침 (PRD F12, UI.md 6장 /privacy). 로그인 없이 열림, 카드 없이 글만, 하단 탭 없음
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. 모으는 정보",
    body: [
      "로그인 정보: 카카오·Google 로그인으로 받은 닉네임, 이메일(동의한 경우에만), 로그인 계정 식별값",
      "내가 남긴 기록: 서재에 담은 책, 읽은 페이지, 별점·한줄평, 밑줄 문장, 내 생각, 감정 칩, 목표",
      "사용 횟수: AI 질문·사진 문장 추출을 하루에 몇 번 썼는지",
      "로그인 상태를 유지하기 위한 쿠키",
    ],
  },
  {
    title: "2. 정보를 쓰는 곳",
    body: [
      "모은 정보는 기록을 보여 주고 아래 기능을 제공하는 데에만 써요. 광고나 판매에는 쓰지 않아요.",
      "Anthropic(Claude, 미국): 사진에서 문장을 뽑을 때 사진을, AI 대화에서 질문과 내 기록을 보내요.",
      "OpenAI(미국): 뜻이 비슷한 기록을 찾을 때 기록 글을 보내요.",
      "카카오: 로그인, 책 검색(검색어만 보내요)",
      "Google: 로그인",
      "Supabase: 계정과 기록 저장",
      "Vercel: 앱 서비스 운영",
    ],
  },
  {
    title: "3. 사진은 저장하지 않아요",
    body: [
      "사진은 문장을 뽑는 데에만 쓰고, 문장을 뽑은 뒤에는 어디에도 저장하지 않아요. AI 대화 내용도 저장하지 않아요.",
    ],
  },
  {
    title: "4. 보관 기간과 삭제",
    body: [
      "정보는 계정이 있는 동안 보관해요. 내 정보 화면에서 계정을 삭제하면 계정과 모든 기록이 바로 지워져요.",
    ],
  },
  {
    title: "5. 운영자와 문의",
    body: [
      `운영자: ${OPERATOR_NAME}`,
      CONTACT_EMAIL ? `문의: ${CONTACT_EMAIL}` : "문의: 문의 메일은 준비 중이에요. 준비되면 이곳과 내 정보 화면에 안내할게요.",
    ],
  },
];

// 처음 연 화면에서 '뒤로'를 누르면 로그인했으면 내 정보, 아니면 로그인으로.
// 로그인 확인(쿠키)은 미리 만들 수 없어서 이 줄만 Suspense 안에서 나중에 채운다(배포 빌드가 멈추지 않게).
// 확인하는 동안에는 같은 모양의 줄('뒤로'는 로그인으로)을 먼저 보여 준다
async function PrivacyBack() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const fallbackHref = data?.claims?.sub ? "/me" : "/login";
  return <PrivacyBackBar fallbackHref={fallbackHref} />;
}

export default function PrivacyPage() {
  return (
    <main className="flex flex-col gap-6 px-5 pb-12">
      <div className="flex flex-col gap-1">
        <Suspense fallback={<PrivacyBackBar fallbackHref="/login" />}>
          <PrivacyBack />
        </Suspense>
        <p className="text-sub text-text-sub">시행일: {PRIVACY_EFFECTIVE_DATE}</p>
      </div>
      <p className="text-body leading-relaxed">
        독서 기록 앱은 기록을 남기는 데 필요한 정보만 모으고, 소중히 다룰게요.
      </p>
      {SECTIONS.map((section) => (
        <section key={section.title} className="flex flex-col gap-2">
          <h2 className="text-subtitle">{section.title}</h2>
          {section.body.map((line) => (
            <p key={line} className="text-body leading-relaxed">
              {line}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
