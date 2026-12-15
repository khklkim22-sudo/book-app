# 기술 스택
확인일 2026-12-11 · 버전 칸은 프로젝트 초기 설정 후 package.json의 실제 값으로 채운다(추측 금지)

기준 문서: docs/기획안.md, docs/PRD.md, docs/DECISIONS.md

## 구성

| 구분 | 선택 | 버전 | 선택 이유 | 고려한 대안 |
| --- | --- | --- | --- | --- |
| 언어 | TypeScript | 5.9.3 | 실행 전에 오류를 잡아줌 | JavaScript |
| 프레임워크 | Next.js (App Router) | 16.5.1 (React 19.3.1) | 자료가 많고 Vercel 배포가 쉬움. 화면과 서버 기능(API 키를 숨기는 서버 코드)을 한 프로젝트에서 | - |
| 스타일 | Tailwind CSS | 4.3.3 (@tailwindcss/turbopack 4.3.3, 설정 파일 없이 globals.css에서 테마 등록) | UI.md의 색·글꼴 이름을 테마로 등록 | CSS 직접 작성 |
| 화면 부품 | shadcn/ui | shadcn 4.24.1 (스타일 base-nova, 기본색 neutral) | 버튼·입력창·확인창 등 기본 부품, 코드가 내 프로젝트에 복사되어 UI.md 값으로 고칠 수 있음 | 직접 제작 |
| shadcn/ui 부속 | @base-ui/react, cn, class-variance-authority, tw-animate-css | @base-ui/react 1.9.0, cn 0.5.2, class-variance-authority 0.7.1, tw-animate-css 1.4.0 | shadcn/ui 초기화 때 함께 설치. @base-ui/react=부품 동작 뼈대, cn=클래스 합치기(clsx+tailwind-merge 대체), 나머지=부품 스타일·애니메이션 | radix-ui 뼈대, clsx+tailwind-merge |
| 알림 메시지 | sonner | 2.0.8 | shadcn/ui 공식 알림(토스트) 부품, 화면 읽기 프로그램 지원. shadcn 기본의 next-themes(다크 모드)는 빼고 설치 | 직접 제작 |
| 아이콘 | lucide-react | 1.90.0 | shadcn/ui 기본 아이콘, 선형(stroke) SVG라 UI.md 규칙과 맞음 | 직접 SVG |
| 글꼴 | Noto Sans KR (next/font/google) | - | UI.md 글꼴, 직접 파일을 받지 않고 Next.js 기능으로 불러옴 | 글꼴 파일 직접 포함 |
| DB | Supabase (PostgreSQL) | 프로젝트 book-app, 지역 Northeast Asia (Seoul), Free (2026-12-12 생성) | 관리 화면 중심, RLS로 "내 데이터는 나만", 로그인과 같은 곳에서 관리 | Neon |
| 로그인 | Supabase Auth (카카오·구글) | - | 카카오 로그인 공식 지원 | Neon Auth(카카오 지원 확인 필요), 별도 로그인 서비스 |
| Supabase 연결 | @supabase/supabase-js, @supabase/ssr | @supabase/supabase-js 2.120.0, @supabase/ssr 0.12.7 | Next.js에서 로그인 상태(쿠키)를 유지하는 공식 방법 | - |
| 책 정보 | 카카오 책 검색 API | - | 국내 도서 메타데이터, 카카오 로그인과 같은 개발자 콘솔. 출시 전 약관 확인 | 다른 도서 API |
| 사진 문장 추출 | Claude Haiku 5.5 (`claude-haiku-5-5`) | - | 사진을 읽고 문장을 뽑는 멀티모달 LLM, 빠르고 저렴 | 일반 OCR 서비스 |
| Claude 연결 | @anthropic-ai/sdk | 1.20.0 | Anthropic 공식 라이브러리, 서버에서만 호출 | 직접 HTTP 호출 |
| 바코드 읽기 (2단계 F8) | barcode-detector (+ zxing-wasm) | barcode-detector 3.2.6 (zxing-wasm 3.1.9) | 휴대폰의 바코드 읽기 기능이 안드로이드 크롬에만 있어 아이폰에서도 되게 채움. 휴대폰 기능이 있으면 그것을 쓰고, 없을 때만 불러옴. 읽기 파일(.wasm, 약 1MB)은 기본값대로 jsDelivr에서 받음 | 브라우저 기능만(아이폰 안 됨), @zxing/browser |
| 배포 | Vercel | - | GitHub push 시 자동 배포, Next.js 제작사 | Netlify |
| 코드 관리 | Git + GitHub (private) | Git 2.56.0 | 단계별 커밋, 백업, Vercel 연결 | - |

2단계 이후 추가 예정 (1차에서는 설치하지 않음)

| 구분 | 선택 | 쓰는 기능 |
| --- | --- | --- |
| 벡터 검색 | Supabase pgvector | 의미 검색, AI 대화의 근거 기록 찾기 |
| 임베딩 | OpenAI text-embedding-3-small | 기록을 숫자 벡터로 바꿔 저장 |
| AI 대화 | Claude Haiku로 시작, 품질 보고 Sonnet | /chat |

## 실행 환경

- Node.js v26.13.0 (`node -v`, 2026-12-11 확인)
- 패키지 관리: npm 11.20.0 (`npm -v`)
- 에디터: VS Code, 개발 도구: Claude Code

## 환경변수 (값은 .env에만)

.env.example과 같은 목록. Vercel 환경변수에도 같은 이름으로 등록한다.

| 이름 | 용도 | 공개 여부 | 쓰는 때 |
| --- | --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Supabase 프로젝트 주소 | 브라우저 공개 가능 | 1차 |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Supabase 공개 키(RLS가 데이터를 지킴) | 브라우저 공개 가능 | 1차 |
| SUPABASE_SECRET_KEY | Supabase 비밀 키(RLS를 건너뜀). 계정 삭제 등 서버 관리 작업에만 | 서버 전용 | 1차 (F1 계정 삭제) |
| KAKAO_REST_API_KEY | 카카오 책 검색 API | 서버 전용 | 1차 (F2) |
| ANTHROPIC_API_KEY | 사진 문장 추출(Claude) | 서버 전용 | 1차 (F3) |
| OPENAI_API_KEY | 임베딩 | 서버 전용 | 2단계 |

- `NEXT_PUBLIC_`으로 시작하는 값은 브라우저에 그대로 보인다. Supabase URL과 공개 키에만 붙이고, 나머지 키에는 절대 붙이지 않는다
- 카카오·구글 로그인의 클라이언트 ID·비밀 값은 앱 .env가 아니라 Supabase 관리 화면(Authentication > Providers)에 입력한다
- Supabase 키 이름은 초기 설정 때 Supabase 공식 안내에 나오는 이름과 다르면 그 이름으로 바꾸고 이 표와 .env.example을 함께 고친다

## 무료 요금제 한도 (콘솔에서 확인 후 기록)

| 서비스 | 확인할 한도 | 확인 결과 |
| --- | --- | --- |
| Supabase Free | DB 용량, 활성 프로젝트 2개(DECISIONS 기준), 오래 쓰지 않으면 프로젝트 일시 정지, 월간 사용자 수 | (확인 후 기록) |
| Vercel Hobby | 개인·비상업용 조건(부분 유료 구독 시작 전 요금제 재검토), 빌드·전송량 | (확인 후 기록) |
| 카카오 책 검색 API | 하루 호출 한도, 데이터 저장·상업적 이용 범위 | (확인 후 기록) |
| Anthropic API | 유료(사용량 과금). 콘솔에서 월 사용 한도 설정 | 월 사용 한도 설정함(2026-12-15) |
| OpenAI API | 2단계부터. 쓰기 전에 월 사용 한도 설정 | - |

## 규칙

- 이 목록에 없는 라이브러리는 추가 전에 확인받는다
- 버전을 올리거나 도구를 바꾸면 DECISIONS.md에 기록한다
- API 키를 쓰는 코드(카카오, Claude, Supabase 비밀 키)는 서버 코드(Route Handler, Server Action)에만 둔다
- 사진은 서버로 보내 문장만 추출하고 어디에도 저장하지 않는다(Supabase Storage 사용 안 함)
- 테이블 변경은 Supabase 마이그레이션 파일로 남겨 커밋한다

## 질문

- ~~Q1. TypeScript, Tailwind CSS, shadcn/ui, lucide-react 확정 여부~~ → 확정 (DECISIONS.md 2026-12-11)
- ~~Q2. Supabase URL 공개(NEXT_PUBLIC_) 여부~~ → URL·공개 키만 공개로 확정 (DECISIONS.md 2026-12-11)
- ~~Q3. 마이그레이션을 Supabase CLI로 할지, SQL 편집기 SQL을 파일로 저장할지?~~ → SQL Editor 실행 + supabase/migrations/ 파일로 확정 (DECISIONS.md 2026-12-12)
- ~~Q4. 사진 문장 추출 하루 사용 횟수 제한(PRD Q10)이 정해지면 그 값을 어디에 둘지(코드 상수 / DB)~~ → 한도 20은 코드 상수(src/app/notes/new/photo-actions.ts), 쓴 횟수는 photo_extract_usage 테이블 (DECISIONS.md 2026-12-13)
