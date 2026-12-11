# PROGRESS

## 현재 단계
- 0~3단계 문서 준비 완료. 구현 시작 전

## 다음 단계
- PRD 체크리스트 '초기 설정 + 첫 배포'의 첫 항목: Next.js 프로젝트 초기 설정 (TECH_STACK.md 기준)
  - 계획 확정(2026-12-11): 폴더가 비어 있지 않으므로 임시 폴더에서 create-next-app(TS, Tailwind, ESLint, App Router, src/, @/*, npm, 설치·git 생략) → 파일 옮기기(.gitignore는 병합, CLAUDE.md 덮어쓰기 금지) → npm install → shadcn init(부품 추가 없음) → dev·build·lint 확인 → 문서 갱신 → `chore: Next.js 프로젝트 초기 설정`
  - [ ] 먼저 프로젝트 폴더를 C:\dev\book-app 으로 옮기고 그 폴더에서 Claude Code 다시 열기 (DECISIONS.md)
- 시작 전에 직접 할 일
  - [ ] GitHub private 저장소 만들고 주소 알려주기 → 연결·push
  - [ ] Supabase 프로젝트 만들기 (Supabase 연결 항목 전에)
  - [ ] Vercel 가입 (첫 배포 항목 전에)
  - [ ] Anthropic·OpenAI 콘솔 월 사용 한도 설정
  - [ ] claude.ai 채팅 프로젝트: 설명에서 '(1주일)' 삭제, 지침 입력, 지식 베이스에 PRD·UI·TECH_STACK·DECISIONS·CLAUDE.md 올리기

## 결정이 남은 질문
- PRD.md 8장 Q1~Q18 (구현에 바로 걸리는 것: Q4 전체 쪽수, Q9 사진 문장 저장 단위, Q11 날짜순 목록·검색 화면, Q13 '기록한 날' 기준)
- UI.md 질문 Q1~Q6, Q8~Q9 (첫 화면 전: Q1 기록표 색, Q2 소제목·숫자 크기, Q5 미정 화면 배치)
- TECH_STACK.md 질문 Q3~Q4

## 완료
- 2026-12-11 로컬 Git 저장소(main), .gitignore, 첫 커밋
- 2026-12-11 DECISIONS.md 저장소용 정리, PRD.md·UI.md·TECH_STACK.md·.env.example·CLAUDE.md 작성

## 해결한 오류
- (아직 없음)
