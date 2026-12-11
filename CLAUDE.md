# CLAUDE.md

독서 기록 모바일 웹앱(PWA). Next.js + Supabase + Vercel. 사용자는 개발 초보자다.

## 참고 문서
- 진행 상황: docs/PROGRESS.md (작업 시작 전 반드시 읽을 것)
- 기능 명세: docs/PRD.md (F1~F5, 완료 기준, 구현 체크리스트)
- 화면 규칙: docs/UI.md (화면 작업 전 반드시 읽을 것)
- 기술 스택: docs/TECH_STACK.md
- 결정 기록: docs/DECISIONS.md (이미 정한 것을 뒤집지 말 것)
- 원본: docs/기획안.md, docs/ui-ref/화면-구성안.md, 작업 절차: docs/guide/개발절차.md

## 실행 명령어 (초기 설정 후)
- 개발 서버: npm run dev → http://localhost:3000
- 빌드: npm run build

## 작업 규칙
- 나는 초보자다. 무엇을 바꿨는지 쉬운 말로 요약하고, 화면에서 확인하는 방법을 알려줄 것
- 한 번에 PRD 체크리스트 항목 하나만 구현할 것. 큰 변경 전에는 계획을 먼저 보여줄 것
- PRD의 '질문'에 걸리는 부분은 추측하지 말고 물어볼 것
- 색·글자 크기·간격은 UI.md의 값(테마 이름)만 쓸 것. 새 값이나 부품이 필요하면 UI.md에 먼저 추가하자고 제안할 것
- 화면을 만들 때는 로딩(회색 자리표시)·빈 화면(안내+다음 행동 버튼)·오류(쉬운 이유+다시 시도) 상태도 함께 만들 것
- TECH_STACK.md에 없는 라이브러리를 추가할 때는 먼저 물어볼 것
- 단계가 끝나면 PRD.md 체크리스트와 PROGRESS.md를 업데이트할 것
- 중요한 선택은 DECISIONS.md 표 맨 위에 한 줄로 기록할 것
- 커밋 메시지는 "종류: 내용" (feat, fix, docs, style, refactor, chore). 문서와 코드를 같은 커밋에

## 이 앱의 지켜야 할 규칙
- 비밀 값(API 키, Supabase 비밀 키)은 .env에만 두고 커밋하지 말 것. NEXT_PUBLIC_은 Supabase URL·공개 키에만
- 카카오·Claude·Supabase 비밀 키를 쓰는 코드는 서버 코드(Route Handler, Server Action)에만 둘 것
- 모든 테이블에 user_id와 RLS(auth.uid() = user_id). 테이블 변경은 마이그레이션 파일로 남길 것
- DROP, DELETE, TRUNCATE, rm -rf, git push --force, git reset --hard는 실행 전 무엇이 사라지는지 설명하고 확인받을 것
- 날짜는 한국 시간(Asia/Seoul) 새벽 4시 기준
- 사진 원본은 문장 추출 후 어디에도 저장하지 않을 것
- 빈칸·끊긴 연속 기록에 경고색을 쓰지 않을 것
