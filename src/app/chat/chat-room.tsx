"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpIcon } from "lucide-react";
import { cn } from "cn";

import { BookCover } from "@/components/book-cover";
import { Card } from "@/components/card";
import { chipToggleClass } from "@/components/chip-toggle-class";
import { EmptyState, ErrorState, LoadingState, Skeleton } from "@/components/screen-states";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatMonthDay } from "@/app/library/book-info";
import { callAction } from "@/lib/call-action";
import type { ChatTurn } from "@/lib/ai-chat";
import { AI_CHAT_MAX_QUESTION } from "@/lib/ai-chat-limit";
import { EmotionIcon } from "@/components/emotion-icon";
import { EMOTIONS } from "@/lib/emotions";

import { askAiChat, type EvidenceCard } from "./actions";

const MAX_QUESTION = AI_CHAT_MAX_QUESTION;
// 근거 카드는 처음에 2개만, 나머지는 "더 보기" (PRD F9)
const FIRST_EVIDENCE = 2;
// 대화 시작 전 추천 질문 칩 (PRD F9)
const SUGGESTED_QUESTIONS = ["이번 달 내 키워드는?", "두 책의 공통점 찾기", "요즘 자주 떠올린 생각은?"];

type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; text: string; evidence: EvidenceCard[] };

type Pending = { question: string; error?: string };

// AI 대화 본문 (PRD F9, UI.md 6장): 제목 줄(남은 횟수 배지) + 말풍선 대화 + 입력 줄.
// 대화는 이 화면에만 있고 저장하지 않는다. 화면을 떠나면 사라진다
export function ChatRoom({
  quoteCount,
  memoCount,
  hasNotes,
  initialRemaining,
  initialQuestion = "",
}: {
  quoteCount: number;
  memoCount: number;
  hasNotes: boolean;
  initialRemaining: number;
  /** 입력창에 미리 채워 둘 질문(회고 카드 [AI와 돌아보기]). 채우기만 하고 보내지 않는다 */
  initialQuestion?: string;
}) {
  const [remaining, setRemaining] = useState(initialRemaining);
  const [messages, setMessages] = useState<Message[]>([]);
  // 답을 기다리는 질문(실패하면 이유를 함께 담아 [다시 시도]를 보여 줌)
  const [pending, setPending] = useState<Pending | null>(null);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState(initialQuestion);
  const nextId = useRef(1);
  const bottomRef = useRef<HTMLDivElement>(null);

  // 새 말풍선이 생기면 맨 아래로
  useEffect(() => {
    if (messages.length > 0 || pending) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  async function send(question: string) {
    const q = question.trim();
    if (q === "" || sending) return;

    // 앞 대화(질문·답 글만)를 함께 보낸다
    const history: ChatTurn[] = messages.map((m) => ({ role: m.role, text: m.text }));
    setSending(true);
    setPending({ question: q });
    setInput("");

    const result = await callAction(askAiChat(q, history));
    setSending(false);

    if ("error" in result) {
      setPending({ question: q, error: result.error });
      return;
    }
    if (result.remaining !== undefined) setRemaining(result.remaining);

    if (!result.ok) {
      if (result.reason === "limit") {
        // 횟수를 다 썼으면 질문을 입력창에 돌려놓지 않고 안내만
        setPending(null);
        return;
      }
      setPending({ question: q, error: result.message });
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: "user", text: q },
      { id: nextId.current++, role: "assistant", text: result.answer, evidence: result.evidence },
    ]);
    setPending(null);
  }

  const canType = hasNotes && remaining > 0;

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-title">내 기록과 대화</h1>
          {/* 0회여도 경고색을 쓰지 않는다 */}
          <span
            className={cn(
              "shrink-0 rounded-lg px-2 py-1 text-sub",
              remaining > 0 ? "bg-accent-bg text-accent-text" : "bg-track text-text-sub",
            )}
          >
            오늘 {remaining}회 남음
          </span>
        </div>
        <p className="text-sub text-text-sub">
          밑줄 {quoteCount}개 · 메모 {memoCount}개에서 찾아 답해요
        </p>
      </div>

      {!hasNotes ? (
        <EmptyState
          title="기록이 쌓이면 AI와 이야기할 수 있어요"
          description="밑줄이나 메모를 남기면 그 기록에서 찾아 답해요."
          action={
            <Link href="/notes/new" className={buttonVariants({ variant: "primary" })}>
              기록 추가
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {messages.length === 0 && !pending && (
            <div className="flex flex-col gap-3">
              <p className="text-body text-text-sub">내 기록에서 찾아 답해 드려요. 궁금한 걸 물어보세요.</p>
              {/* 추천 질문 칩: 누르면 바로 보낸다. 횟수를 다 썼으면 보낼 수 없으니 숨김 */}
              {canType && (
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button key={q} type="button" className={chipToggleClass(false)} onClick={() => send(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <UserBubble key={m.id} text={m.text} />
            ) : (
              <AssistantBubble key={m.id} text={m.text} evidence={m.evidence} />
            ),
          )}

          {pending && (
            <>
              <UserBubble text={pending.question} />
              {pending.error ? (
                <Card className="p-0">
                  <ErrorState
                    title="답을 만들지 못했어요"
                    message={pending.error}
                    onRetry={() => send(pending.question)}
                  />
                </Card>
              ) : (
                <Card>
                  <LoadingState className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-11/12" />
                    <Skeleton className="h-4 w-2/3" />
                    <p className="mt-1 text-sub text-text-sub">기록을 찾고 있어요</p>
                  </LoadingState>
                </Card>
              )}
            </>
          )}

          <div ref={bottomRef} />
          {/* 아래 고정 입력 줄에 마지막 말풍선이 가리지 않게 */}
          <div className="h-17" aria-hidden />
        </div>
      )}

      {hasNotes && (
        <div className="fixed inset-x-0 bottom-21 z-40 mx-auto max-w-app bg-bg px-5 py-3">
          {canType ? (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_QUESTION}
                placeholder="내 기록에 대해 물어보세요"
                aria-label="질문"
                enterKeyHint="send"
                className="h-11 min-w-0 flex-1 rounded-full border border-border bg-surface px-4 text-body outline-none placeholder:text-text-sub focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="보내기"
                disabled={sending || input.trim() === ""}
                className="rounded-full disabled:bg-track disabled:text-text-sub disabled:opacity-100"
              >
                <ArrowUpIcon aria-hidden />
              </Button>
            </form>
          ) : (
            <p className="flex h-11 items-center justify-center text-center text-sub text-text-sub">
              오늘 질문을 모두 썼어요. 내일 새벽 4시에 다시 채워져요.
            </p>
          )}
        </div>
      )}
    </>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[80%] rounded-lg bg-primary p-3 text-body break-words whitespace-pre-line text-surface">
        {text}
      </p>
    </div>
  );
}

function AssistantBubble({ text, evidence }: { text: string; evidence: EvidenceCard[] }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? evidence : evidence.slice(0, FIRST_EVIDENCE);
  const hidden = evidence.length - shown.length;

  return (
    <Card className="flex flex-col gap-3">
      <p className="text-body break-words whitespace-pre-line">{text}</p>
      {evidence.length > 0 && (
        <>
          <p className="text-sub text-text-sub">근거 기록</p>
          <div className="flex flex-col gap-2">
            {shown.map((e) => (
              <EvidenceCardView key={e.noteId} card={e} />
            ))}
          </div>
          {hidden > 0 && (
            <Button
              type="button"
              variant="text"
              size="text"
              className="self-start text-sub text-text-sub"
              onClick={() => setShowAll(true)}
            >
              근거 기록 {hidden}개 더 보기
            </Button>
          )}
        </>
      )}
    </Card>
  );
}

// 근거 카드: 표지 40×60 / 책 제목 / 밑줄 문장 또는 내 생각 앞부분 2줄 / 감정 칩 + "p.142 · 12월 9일". 누르면 책 상세
function EvidenceCardView({ card }: { card: EvidenceCard }) {
  const meta = [card.page ? `p.${card.page}` : null, formatMonthDay(card.recordDate)].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/books/${card.bookId}`}
      className="flex gap-3 rounded-lg border border-border p-3 active:bg-track"
    >
      <BookCover src={card.thumbnailUrl} title={card.bookTitle} width={40} height={60} className="h-15 w-10 rounded-sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-sub font-bold">{card.bookTitle}</p>
        <p className="line-clamp-2 text-sub break-words">{card.quote ?? card.thought}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {EMOTIONS.filter((e) => card.emotions.includes(e.key)).map((e) => (
            <span
              key={e.key}
              className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-sub whitespace-nowrap ${e.className}`}
            >
              <EmotionIcon emotion={e.key} className="size-3" />
              {e.label}
            </span>
          ))}
          <span className="text-sub text-text-sub">{meta}</span>
        </div>
      </div>
    </Link>
  );
}
