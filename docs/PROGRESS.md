# PROGRESS

## 현재 단계
- 초기 설정 + 첫 배포 완료. 다음은 공통 부품(UI.md)

## 다음 단계
- PRD 체크리스트 '공통 부품'의 첫 항목: 색·글꼴·간격을 Tailwind 테마에 등록
  - 시작 전 필요: UI.md 질문 Q1(기록표 색), Q2(소제목·숫자 크기), Q5(미정 화면 배치) 결정
- 시작 전에 직접 할 일
  - [x] Supabase 프로젝트 만들기 (2026-12-12, 기존 프로젝트는 CSV로 백업 후 정리)
  - [ ] Supabase 비밀 키(sb_secret_)를 .env에 넣기 (F1 '계정 삭제' 전에. 2026-12-12 대시보드에서 못 찾아 비워 둠)
  - [x] Vercel 가입 (2026-12-12)
  - [ ] Anthropic·OpenAI 콘솔 월 사용 한도 설정
  - [ ] claude.ai 채팅 프로젝트: 설명에서 '(1주일)' 삭제, 지침 입력, 지식 베이스에 PRD·UI·TECH_STACK·DECISIONS·CLAUDE.md 올리기

## 결정이 남은 질문
- PRD.md 8장 Q1~Q18 (구현에 바로 걸리는 것: Q4 전체 쪽수, Q9 사진 문장 저장 단위, Q11 날짜순 목록·검색 화면, Q13 '기록한 날' 기준)
- UI.md 질문 Q1~Q6, Q8~Q9 (첫 화면 전: Q1 기록표 색, Q2 소제목·숫자 크기, Q5 미정 화면 배치)
- TECH_STACK.md 질문 Q3~Q4

## 완료
- 2026-12-12 Vercel 첫 배포: 임시 첫 화면("독서 기록", 앱 이름 미정이라 임시), 탭 제목·lang=ko, Vercel에 GitHub 저장소 연결·Supabase URL·공개 키 환경변수 등록, 휴대폰에서 배포 주소 확인. main에 push하면 자동 배포
- 2026-12-12 Supabase 연결: 새 프로젝트(book-app, Seoul), @supabase/supabase-js·@supabase/ssr 설치, src/lib/supabase/client.ts·server.ts, .env에 URL·공개 키. 공개 키로 Supabase 응답 확인, build·lint 확인
- 2026-12-11 GitHub private 저장소(khklkim22-sudo/book-app) 연결, main push
- 2026-12-11 Next.js 16.5.1 프로젝트 초기 설정(TS, Tailwind 4, ESLint, App Router, src/, @/*) + shadcn/ui 초기화(base-nova, 부품 추가 없음). dev·build·lint 확인
- 2026-12-11 프로젝트 폴더를 C:\dev\book-app 으로 이동
- 2026-12-11 로컬 Git 저장소(main), .gitignore, 첫 커밋
- 2026-12-11 DECISIONS.md 저장소용 정리, PRD.md·UI.md·TECH_STACK.md·.env.example·CLAUDE.md 작성

## 참고 (초기 설정에서 알게 된 것)
- Next.js 16은 Tailwind를 PostCSS 대신 Turbopack 설정(next.config.ts)으로 연결한다. tailwind.config 파일 없음, 테마는 src/app/globals.css의 @theme에 등록
- next.config.ts에 cacheComponents·partialPrefetching이 기본으로 켜져 있음
- AGENTS.md는 Next.js가 자동으로 만들고 `next dev` 때 다시 써넣는 파일(AI 도구용 안내). 지우지 않고 커밋해 둠
- shadcn init은 button 부품을 자동으로 만들지만, 계획대로 지움(부품은 '공통 부품' 단계에서 UI.md 기준으로 추가)
- Supabase 로그인 상태 자동 새로 고침(proxy.ts, Next.js 16에서 middleware.ts의 새 이름)은 F1 로그인 단계에서 추가. 서버에서 로그인 확인은 getSession()이 아니라 getClaims() 사용(공식 문서)
- npm install 때 나오는 'ERESOLVE overriding peer dependency' 경고는 버전 호환 안내라 무시해도 됨

## 해결한 오류
- (아직 없음)
