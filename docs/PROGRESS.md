# PROGRESS

## 현재 단계
- **2단계 시작(2026-12-14)**: 첫 기능 F6 감정 칩. PRD에 명세·체크리스트 작성(칩 4개, 직접 태그 없음, 서재 '기록' 쪽 걸러보기). 체크리스트 1번(notes.emotions + 칩 색) 완료. 다음: 2번(기록 추가·수정에서 칩 고르기·저장)
- **PWA 설정 완료(2026-12-14)**: 홈 화면 추가·아이콘·전체 화면. 배포 후 휴대폰에서 확인
- **1차 완료(2026-12-14)**: F1~F5 체크리스트·완료 기준 모두 완료, 1차 마무리 점검 완료, 배포 주소에 반영
- 1차 마무리 완료(2026-12-13): 빌드·배포 후 휴대폰에서 확인
- F1 로그인 완료. F2 서재·진행률: 책 검색·담기, 서재, 책 상세, 읽은 페이지, 완독 처리 완료. 책 삭제 완료. F2 체크리스트 모두 완료
- F3 기록 입력: notes 테이블 완료. /notes/new 직접 입력 완료(로컬 확인). 사진 문장 추출 완료(로컬 확인). F3 체크리스트 모두 완료
- F5 홈 기록표: 기록 날짜 집계(daily_activity 뷰) 완료(확인). 홈 화면 틀 + 숫자 카드 3개 완료(확인). 최근 15주 기록표 완료(확인). 읽는 중 책 카드 완료(확인). 기록표 날짜별 결과·칸 색 구분(기록·완독·중단) 완료(확인, 2026-12-14). F5 체크리스트 모두 완료
- F4 기록 목록·검색: 책 상세 기록 목록 페이지순·최신순 완료(확인). 날짜순 목록(서재 '책 / 기록') 완료(확인). 키워드 검색 완료(확인). 기록 수정 완료(확인). 기록 삭제 완료(확인). F4 체크리스트 모두 완료

## 다음 단계
- F6 감정 칩: PRD 7장 체크리스트 순서대로 하나씩
- 남은 정리(1차 기능과 무관)
  - 새벽 4시 시험 기록이 아직 남아 있음(2026-12-14 기준, 12월 10일 칸 "기록 1개"): notes에서 thought = '[시험] 새벽 4시 확인용 기록' 1개. 지울 때는 먼저 select로 1줄 확인, 삭제 전 사용자 확인
- 다음 차수 후보: PRD 2단계(AI 대화, 의미 검색, 바코드 등록, 독서 기록표 화면 /stats 등)
- 로컬에서 'Runtime WorkerExitError ... code: 3221225794'가 나면 메모리 부족(Windows 커밋 메모리 바닥). 컴퓨터 재시작 또는 Edge·VS Code 창 정리 후 npm run dev 다시 시작
- 출시 전 할 일: Google Auth Platform 앱을 '테스트'에서 '게시'로 바꾸기(지금은 테스트 사용자로 등록한 Gmail만 로그인 가능)
- 시작 전에 직접 할 일
  - [x] Supabase 프로젝트 만들기 (2026-12-12, 기존 프로젝트는 CSV로 백업 후 정리)
  - [x] Supabase 비밀 키(sb_secret_)를 .env·Vercel 환경변수에 넣기 (2026-12-12)
  - [x] Vercel 가입 (2026-12-12)
  - [ ] Anthropic·OpenAI 콘솔 월 사용 한도 설정
  - [ ] claude.ai 채팅 프로젝트: 설명에서 '(1주일)' 삭제, 지침 입력, 지식 베이스에 PRD·UI·TECH_STACK·DECISIONS·CLAUDE.md 올리기

## 결정이 남은 질문
- PRD.md 8장 남은 질문 Q1, Q18
- UI.md 질문 Q6, Q8~Q9

## 완료
- 2026-12-14 F6 감정 칩 1번: 마이그레이션 20261214010000_add_note_emotions.sql(notes.emotions text[] 기본 빈 목록, 허용 값 empathy·question·apply·reread, 중복 금지 함수 text_array_is_distinct) SQL Editor 실행, 기존 기록 emotions {} 확인. globals.css에 chip-empathy·chip-question·chip-apply 바탕/글자 색. src/lib/emotions.ts(칩 이름·순서·색, normalizeEmotions). build·lint 확인
- 2026-12-14 PWA 휴대폰 확인: 배포 주소에서 홈 화면에 추가, 아이콘·이름 "독서 기록"·주소창 없이 열림 확인
- 2026-12-14 PWA 설정 코드: src/app/manifest.ts(이름 "독서 기록", standalone, 바탕·상단 색 bg), 아이콘 public/icons/ 3개(scripts/make-icons.mjs, sharp는 Next.js에 포함), layout.tsx에 아이폰 설정(appleWebApp·apple-touch-icon)·viewport themeColor, proxy.ts가 manifest.webmanifest를 로그인 검사에서 뺌. 오프라인 없음. build 확인, 로그아웃 상태에서 매니페스트·아이콘 200 확인
- 2026-12-14 1차 완료로 정리. 시험 기록 삭제는 보류(위 '남은 정리')
- 2026-12-14 기록표 칸 색 구분 확인: SQL Editor에서 add_stopped_at 마이그레이션 실행, 홈에서 12-13 칸 파랑(완독), 책을 중단으로 바꾸면 오늘 칸 주황·누르면 "중단 1권", 안내 줄 색 확인. PRD F5 완료 기준·체크리스트 완료 표시
- 2026-12-14 기록표 칸 색 구분 코드: 완독한 날 finish(파랑 #378ADD) > 중단한 날 stop(주황 #EF9F27) > 기록한 날 progress, 아무것도 없으면 track. 완독 점은 없앰. 안내 한 줄 "■ 기록 ■ 완독 ■ 중단", 누르면 "… · 완독 1권 · 중단 1권". 마이그레이션 20261214000000_add_stopped_at.sql(user_books.stopped_at). 상태를 '중단'으로 바꾸면 stopped_at = 오늘(이미 중단이면 그대로, 다른 상태로 바꿔도 남김). getBookDayCounts(home-data.ts). globals.css에 finish·stop 색. PRD·UI.md·DECISIONS 기록. build·lint 확인
- 2026-12-14 새벽 4시 시험: SQL Editor로 '12-11 03:50' 기록(record_date 12-10)을 넣고 홈에서 12월 10일 칸 "기록 1개" 확인. PRD F5 완료 기준 3번 완료 표시(시험 기록 삭제는 아직)
- 2026-12-14 기록표 날짜별 결과·완독 점 로컬에서 확인(12-13 칸 완독 점, 누르면 날짜·기록 수·완독 권수, 360px 폭). PRD F5 완료 기준·체크리스트 완료 표시
- 2026-12-14 기록표 날짜별 결과·완독 점 코드: 완독한 날(user_books.finished_at)은 칸 가운데 4px 점(초록 칸엔 흰 점, 회색 칸엔 primary 점), 기록표 아래 안내 한 줄(기록한 날 · 완독한 날), 칸을 누르면 "12월 10일 목요일 · 기록 3개 · 완독 1권". 기록 수는 daily_activity의 note_count, 완독 날짜는 getFinishedCounts(home-data.ts, 최근 15주만). PRD F5 내용·규칙·완료 기준 2개·체크리스트 1개 추가, UI.md·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-14 홈 기록표 날짜 알아보기 쉽게 코드(확인, 배포): 오늘 칸 primary 테두리, 칸을 누르면 아래 줄에 "12월 10일 목요일 · 기록함"(다시 누르면 원래 문구). 칸 16px → 14px로 폭 266px(360px 휴대폰에 맞음, 전에는 10px 넘침). 요일·달 글자도 만들어 봤지만 사용자 선택으로 뺌. 누르는 부분은 브라우저용 파일 src/app/(home)/home-heatmap-grid.tsx로 나눔. UI.md·DECISIONS 기록(2026-12-13 결정 '변경됨'). 데이터베이스 변경 없음. build·lint 확인
- 2026-12-14 12-13·12-14에 기록하고 홈에서 연속 기록 "2일" 확인. PRD F5 완료 기준 2번 완료 표시
- 2026-12-13 배포 주소에서 기록 추가 확인(직접 입력·사진 문장 추출 저장). Vercel 환경변수 ANTHROPIC_API_KEY를 새 키로 바꾸고 Redeploy
- 2026-12-13 배포 주소에서 휴대폰으로 확인: /preview는 없는 주소 화면, 기록 저장 → 오늘 칸 색칠·이번 달 기록일 +1, 완독 처리 → 올해 완독 +1, 읽는 중 책 카드 → 책 상세, 새 계정 빈 기록표(경고색 없음)·안내+버튼. PRD F5 완료 기준 1·4·5·6번, 1차 마무리 마지막 항목 완료 표시. 1차 마무리 완료
- 2026-12-13 확인용 임시 화면 /preview, /preview/fixed 삭제(다른 곳에서 쓰지 않음). build·lint 확인
- 2026-12-13 계정 2개 데이터 분리·계정 삭제 확인: 다른 계정의 홈·서재·기록·검색에 안 보임, 다른 계정의 책·기록 주소를 직접 넣으면 "없는" 안내, 같은 책은 계정마다 담을 수 있음. 계정 삭제 후 SQL Editor 조회로 그 계정의 책·기록·프로필이 남지 않음 확인. 코드 점검: 4개 테이블 모두 RLS(본인만)·계정 삭제 시 CASCADE, 비밀 키는 서버가 확인한 본인 id만 사용. 코드·데이터베이스 변경 없음. PRD 1차 마무리 항목 완료 표시
- 2026-12-13 화면 상태 점검 고친 것 확인(인터넷 끊김 알림·버튼 복구, 없는 주소 화면). PRD 1차 마무리 '모든 화면의 로딩·빈 화면·오류 상태 점검' 완료 표시
- 2026-12-13 모든 화면 로딩·빈 화면·오류 상태 점검(확인 전): 로딩·빈 화면·오류는 모든 화면에 있었음. 고친 것 3가지: (1) 저장·삭제 7곳(기록 저장·삭제, 읽은 페이지, 상태 변경·완독, 책 담기·삭제, 계정 삭제)을 callAction으로 감싸 인터넷이 끊겨도 버튼이 멈추지 않고 알림 (2) 없는 주소 화면 not-found.tsx (3) 공통 오류 화면 app/error.tsx. UI.md 8장·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 읽는 중 책 카드 확인(책·진행률·밑줄 수, 누르면 책 상세). PRD F5 구현 체크리스트 '읽는 중 책 카드' 완료 표시, F5 체크리스트 모두 완료
- 2026-12-13 읽는 중 책 카드 코드(확인 전): 홈 기록표 아래 '읽는 중' 소제목 + 가장 최근에 바뀐 읽는 중 책 1권(표지·제목·저자 · 쪽수·진행 막대·"54% · 밑줄 N개", 누르면 책 상세). 2권 이상이면 "읽는 중 N권 모두 보기 ›"(서재로). 없으면 안내 + [책 찾기]. 로딩 회색 자리표시, 오류는 홈 error.tsx(src/app/(home)/home-reading.tsx, home-data.ts getReadingBook). UI.md·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 최근 15주 기록표 확인(홈에서 칸·기록한 날 수가 맞음). PRD F5 구현 체크리스트 '최근 15주 기록표' 완료 표시
- 2026-12-13 최근 15주 기록표 코드(확인 전): 홈 숫자 카드 아래에 기록표 카드(src/app/(home)/home-heatmap.tsx). 15열(주) × 7행(일~토), 기록한 날 progress·안 한 날 track, 오늘 뒤 칸은 그리지 않음, 칸마다 날짜·기록 여부 이름. 아래에 "최근 15주 · 기록한 날 N일". 새 계정은 "아직 기록이 없어요" + [기록 추가]. 로딩 회색 자리표시, 오류는 홈 error.tsx. getDailyActivitySummary에 cache를 씌워 숫자 카드와 기록표가 한 번만 불러옴. UI.md·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 홈 숫자 카드 3개 확인(날짜·제목·연속 기록·이번 달 기록일·올해 완독 숫자가 맞음). PRD F5 구현 체크리스트 '홈 숫자 카드 3개' 완료 표시
- 2026-12-13 홈 화면 틀 + 숫자 카드 3개 코드(확인 전): 임시 첫 화면을 홈으로 교체(src/app/(home)/, 괄호 폴더라 주소는 그대로 /, 홈 전용 error.tsx). 날짜("12월 13일 일요일", 새벽 4시 기준) + 제목 "오늘도 한 줄 남겨볼까요?" + 숫자 카드 3개(연속 기록 / 이번 달 기록일 / 올해 완독, 눌러도 이동 없음) + 하단 탭. 올해 완독은 user_books의 finished_at이 올해인 책 수. 연속 기록이 끊겼을 때만 "다시 시작해 볼까요?"(기록이 한 번도 없으면 문구 없음). 로딩 회색 자리표시, 오류 + 다시 시도. login-status.tsx(확인용 숫자) 삭제. UI.md·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 기록 날짜 집계 확인: SQL Editor에서 daily_activity 마이그레이션 실행, 첫 화면 숫자(연속·이번 달·기록한 날)가 맞게 나옴. PRD F5 구현 체크리스트 첫 항목 완료 표시
- 2026-12-13 기록 날짜 집계 코드(확인 전): 마이그레이션 daily_activity 뷰(notes를 user_id·record_date별로 세기, security_invoker로 notes RLS 적용, 로그인한 사람만 읽기). src/lib/daily-activity.ts(server-only): getDailyActivitySummary()가 오늘(새벽 4시 기준)·기록한 날짜 목록·연속 기록(오늘 안 썼으면 어제부터, Q14)·이번 달 기록일을 돌려줌. 확인용으로 임시 첫 화면(login-status.tsx)에 숫자 한 줄 표시(홈 만들 때 삭제). 연말·월말 경계 계산 확인. DECISIONS 기록. build·lint 확인
- 2026-12-13 PRD Q13~Q16 결정(추천안): 기록한 날은 기록 저장만·지우면 칸도 비움, 연속 기록은 오늘 안 썼으면 어제까지 그대로, 최장 기록·1년 전 밑줄 카드는 1차 제외, 읽는 중 책은 최근 1권 + "모두 보기". PRD·DECISIONS 기록
- 2026-12-13 기록 삭제 확인(확인창 → 목록에서 사라짐·새로고침 후에도 없음), 책 상세 기록만·페이지순/최신순 전환, 기록 없는 책 안내+[밑줄·메모 추가] 확인. PRD F4 완료 기준 1·5·6번, 구현 체크리스트 '기록 수정·삭제' 완료 표시. F4 완료
- 2026-12-13 기록 삭제 코드: 기록 수정 화면 맨 아래 "기록 삭제"(danger) → 확인창 → deleteNote(Server Action) → 들어온 화면 + 토스트 "기록을 삭제했어요". UI.md 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 기록 수정 확인. PRD F4 완료 기준 4번 완료 표시
- 2026-12-13 기록 수정 코드: 책 상세·서재 '기록'의 기록 카드를 누르면 /notes/[id]/edit(기록 추가 화면 재사용, 제목 "기록 수정", 원래 내용 채움, 책 변경·입력 방식 전환 없음). 저장하면 updateNote(Server Action, 추가와 같은 검사, 기록 날짜·source 그대로) 후 들어온 화면(?from=notes면 서재 '기록', 아니면 책 상세) + 토스트. 없는 기록이면 안내 + [서재로], 불러오기 오류는 error.tsx. UI.md·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 기록 키워드 검색 확인. PRD F4 완료 기준 3번, 구현 체크리스트 '키워드 검색' 완료 표시
- 2026-12-13 기록 키워드 검색 코드: 서재 '기록' 쪽 위 검색창("밑줄, 내 생각에서 찾기", Enter로 검색, 주소 ?view=notes&q=). 밑줄 문장·내 생각에 글자가 그대로 들어간 기록만(영문 대소문자 무시), "'검색어' 검색 결과 N개" + [검색 지우기], 없으면 "결과 없음" 안내. 기록이 0개면 검색창 숨김. UI.md·DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 서재 '기록' 날짜순 목록 화면 확인. PRD F4 완료 기준 2번, 구현 체크리스트 '날짜순 목록' 완료 표시
- 2026-12-13 날짜순 기록 목록 코드: 서재 제목 아래 '책 / 기록' 전환(세그먼트, '기록'이면 주소 /library?view=notes). 기록 쪽은 "기록 N개" + 모든 기록 카드(기록 날짜 최신순, 같은 날은 나중에 쓴 것부터), 카드 맨 위 책 제목을 누르면 책 상세(?from=notes, "‹ 서재"가 기록 쪽으로 돌아옴). 로딩 회색 카드 3개, 빈 화면(책 없으면 [책 검색], 있으면 [밑줄·메모 추가]), 오류는 서재 error.tsx. UI.md 규칙 추가. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 PRD Q11·Q12 결정: 날짜순 목록·키워드 검색은 서재의 '책 / 기록' 전환, 기록 수정은 /notes/[id]/edit(기록 날짜 그대로). PRD·UI·DECISIONS 기록
- 2026-12-13 책 상세 기록 정렬 확인(처음 최신순, 페이지순에서 쪽 번호순·페이지 없는 기록 맨 아래, 기록 1개면 정렬 버튼 없음). PRD F4 구현 체크리스트 첫 항목 완료 표시
- 2026-12-13 책 상세 기록 목록 정렬 코드: "내 기록 N" 오른쪽에 "페이지순 · 최신순" 텍스트 버튼(기록 2개 이상일 때만, 처음엔 최신순, src/app/books/[id]/book-note-list.tsx). 페이지순은 쪽 번호 작은 것부터·같은 쪽이면 먼저 쓴 것부터, 페이지 없는 기록은 맨 아래 최신순. 서버에서 created_at까지 불러와 화면에서 다시 늘어놓음(새로고침하면 최신순). UI.md 정렬 선택 규칙 보충, DECISIONS 기록. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 로컬에서 사진 문장 추출 확인(사진 → 문장 목록 → 고른 문장 저장, 로딩·실패 표시, Storage에 사진 없음). 마이그레이션 photo_extract_usage SQL Editor 실행, .env에 ANTHROPIC_API_KEY. PRD F3 완료 기준 3·4·5번, 구현 체크리스트 완료 표시
- 2026-12-13 사진 문장 추출 코드(확인 전): 기록 추가에 [사진으로 | 직접 입력] 세그먼트(처음엔 직접 입력, src/components/segmented-control.tsx). 사진으로 → [사진 찍기·고르기] → 브라우저에서 긴 변 1568px·1MB 미만 JPEG로 줄임(src/app/notes/new/resize-photo.ts) → Server Action(extractPhoto, photo-actions.ts)이 로그인·하루 횟수 확인 후 Claude Haiku 5.5로 문장·쪽 번호 추출(src/lib/extract-sentences.ts, server-only, structured outputs, effort low) → 선택 문장 카드 목록(여러 개), 쪽 번호는 페이지 칸에 미리 채움 → 고른 문장을 줄바꿈으로 이어 source=photo로 저장. 읽는 중 미리보기(112px)+회색 자리표시, "다시 찍기". 실패: 이유+[다시 시도]·[직접 입력하기], 하루 20회 넘으면 안내+[직접 입력하기]. 고른 뒤 직접 입력으로 바꾸면 밑줄 문장 칸에 들어가 고칠 수 있음. 사진은 어디에도 저장하지 않음. 마이그레이션: photo_extract_usage(사람·날짜·횟수, RLS 본인 읽기만) + use_photo_extract 함수(비밀 키로만 호출, 한도 넘으면 false). ErrorState에 title·extraAction 추가, onRetry 생략 가능. @anthropic-ai/sdk 1.20.0 설치. build·lint 확인
- 2026-12-13 로컬에서 기록 추가 직접 입력 확인(밑줄만·생각만·둘 다 저장 → 책 상세 목록, 둘 다 비면 안내 문구, 잘못된 페이지 오류, [밑줄·메모 추가]로 책 선택된 채 열림, (+) → 취소 시 이전 화면). PRD F3 완료 기준 1·2·6번, 구현 체크리스트 완료 표시
- 2026-12-13 기록 추가(/notes/new) 직접 입력 코드: 상단바(취소/기록 추가/저장), 책 고르기 줄(표지·제목·저자 + "변경" → 바텀 시트 "기록할 책", 모든 상태·'읽는 중' 맨 위, PRD Q10), 밑줄 문장·페이지(폭 96px, 비움 가능)·내 생각, 하단 고정 [기록 저장]. 입력 검사(src/app/notes/new/check-note.ts)를 브라우저·서버가 같이 씀: 둘 다 비면 "밑줄 문장이나 내 생각 중 하나는 적어 주세요.", 페이지는 1 이상 정수. Server Action(createNote) → 책 상세로 이동(replace) + 토스트 "기록을 저장했어요". 취소는 이전 화면으로. 서재에 책이 없으면 안내+[책 검색], 로딩 자리표시, error.tsx. 책 상세: [밑줄·메모 추가] → /notes/new?book=책id, "내 기록 N" + 기록 카드(최신순, src/components/note-card.tsx), 기록 없으면 안내+[밑줄·메모 추가]. 여러 줄 입력창 부품(src/components/text-area-field.tsx) 추가, UI.md에 부품·화면 흐름 추가. 데이터베이스 변경 없음. build·lint 확인
- 2026-12-13 notes 테이블 + RLS(본인 기록만), 밑줄 문장·내 생각 중 하나 필수(공백만은 안 됨), 페이지 1 이상(비움 가능), source manual/photo, record_date 기본값 새벽 4시 기준, updated_at 자동 갱신. user_book_id 필수(PRD Q10 일부: 책 없는 기록 없음)이고 (user_book_id, user_id)를 user_books (id, user_id)에 연결해 남의 책에 기록 불가, 책 삭제 시 기록도 삭제(CASCADE). SQL Editor 실행 후 공개 키로 확인: 조회는 빈 목록, 추가는 RLS로 거부
- 2026-12-13 배포 주소에서 책 삭제 확인
- 2026-12-13 로컬에서 책 삭제 확인(취소 → 그대로, 삭제 → 서재에서 사라짐·새로고침 후에도 없음)
- 2026-12-13 책 삭제 코드: 책 상세 맨 아래 "서재에서 삭제"(danger 텍스트 버튼) → 확인창("이 책을 삭제할까요?" / "이 책의 기록도 함께 지워지고 되돌릴 수 없어요.") → Server Action(deleteBook, RLS로 본인 책만) → 서재로 이동 + 토스트 "서재에서 삭제했어요". 실패하면 토스트로 이유. 기록(notes)은 테이블을 만들 때 user_book_id에 ON DELETE CASCADE를 걸어 함께 지워지게 함(PRD 데이터 규칙). UI.md에 위치·문구 추가. 데이터베이스 변경 없음(삭제 정책은 user_books 만들 때 있음). build·lint 확인
- 2026-12-13 배포 주소에서 완독 처리 확인
- 2026-12-13 완독 처리 코드: SQL Editor에서 마이그레이션 실행, 로컬에서 확인(2026-12-13). 상태 바텀 시트에 '완독' → 같은 시트가 '완독 처리'로 바뀜(별점 1~5 필수, 한줄평 100자 선택, "12 / 100" 글자 수, [완독 저장]). Server Action(finishBook): 상태 완독, 완독 날짜 = 오늘(새벽 4시 기준, src/lib/reading-day.ts), 전체 쪽수를 알면 읽은 페이지 = 전체 쪽수. 이미 완독한 책은 별점·한줄평만 고치고 완독 날짜 유지. 완독에서 다른 상태로 바꿔도 별점·한줄평·완독 날짜는 지우지 않음(다시 완독하면 날짜는 새로). 서재 '최근 완독'에 "12월 13일 완독 · ★ 4". StarRating 부품(src/components/star-rating.tsx), TextField에 showCount. 마이그레이션: user_books에 rating(1~5)·one_line_review(100자 이하) 추가. UI.md에 별점·글자 수 표시 추가. build·lint 확인
- 2026-12-13 배포 주소에서 책 상세 열기·읽은 페이지 기록 확인
- 2026-12-13 읽은 페이지 기록 코드: 책 상세 [읽은 페이지 기록] → 바텀 시트(읽은 페이지·전체 쪽수, 숫자 키패드) → Server Action(recordPages)으로 저장, 토스트, 진행 카드·서재 진행률 갱신. 로컬에서 152/280쪽·54%·새로고침 유지·잘못된 값 오류 문구 확인(2026-12-13). 입력 검사는 src/app/books/[id]/pages.ts(checkPages)를 브라우저·서버가 같이 씀: 빈 값·음수·소수·전체 쪽수보다 큰 값은 입력창 아래 오류 문구. 상태는 바꾸지 않음. 데이터베이스 변경 없음(기존 제약 그대로). build·lint 확인
- 2026-12-13 /books/[id] 책 상세 코드: "‹ 서재", 표지 88×128·제목·저자·출판사, 상태 배지(누르면 바텀 시트에서 읽고 싶은/읽는 중/중단 → Server Action으로 저장, 토스트), 진행 카드("152 / 280쪽"·"54%"·막대 8px, 쪽수 없으면 "쪽수를 입력해 주세요"), [읽은 페이지 기록]·[밑줄·메모 추가](아직 눌리지 않음). 로딩 자리표시·없는 책(안내+[서재로])·error.tsx. BottomSheet 부품(src/components/bottom-sheet.tsx) 추가. 하단 탭을 Suspense로 감쌈(주소가 바뀌는 화면에서 빌드 오류). build·lint 확인. 로컬에서 책 상세 열기·상태 변경 후 서재 칩 반영 확인(2026-12-13)
- 2026-12-13 Vercel 환경변수에 KAKAO_REST_API_KEY 추가 후 Redeploy(배포 주소에서 책 검색 가능)
- 2026-12-13 /library 서재 화면 코드: 제목 "내 서재"+"총 N권", 검색창(Enter → /library/search?q=), 상태 칩 4개(권수, 처음 '읽는 중'), 책 그리드 3열(2:3 표지·진행 막대·제목·"54%"/"쪽수 입력 전", 누르면 /books/[id] — 아직 404), 최근 완독(완독 날짜 최신순 5권). 로컬에서 화면 확인, 배포 주소에서 휴대폰(같은 계정 책 보임)·책 없는 계정(빈 서재 안내) 확인(2026-12-13). 로딩 자리표시·빈 서재(안내+[책 검색])·error.tsx(오류+다시 시도). ProgressBar 부품(src/components/progress-bar.tsx) 추가. build·lint 확인
- 2026-12-13 책 검색·담기 코드: src/lib/kakao-books.ts(서버 전용, server-only), /library/search(검색창 Enter → ?q=, 결과 20권, [담기] → Server Action으로 user_books 저장, "서재에 있음"), BookCover 부품(표지 없으면 회색 상자+책 아이콘). 로딩·검색 전 안내·결과 없음·오류+다시 시도. build·lint 확인, 로컬에서 검색·담기·새로고침 후 "서재에 있음" 확인. 카카오 실제 응답 확인: 쪽수 없음, ISBN "10자리 13자리". UI.md Q8 결정
- 2026-12-13 user_books 테이블 + RLS(본인 책만), 같은 사용자 ISBN 중복 막기, 읽은 페이지 0~전체 쪽수, 시작일 기본값 새벽 4시 기준, updated_at 자동 갱신(set_updated_at 함수, 다른 테이블에서도 재사용). SQL Editor 실행 후 공개 키로 확인: 조회는 빈 목록, 추가는 RLS로 거부. PRD Q4~Q6 결정
- 2026-12-12 계정 삭제: /me [계정 삭제] → 확인창 → Server Action(getClaims로 본인 확인 → 비밀 키로 auth.users 삭제 → CASCADE로 profiles 삭제 → 로그아웃 → /login). 취소·삭제·재로그인 시 새 계정 확인. F1 로그인 완료
- 2026-12-12 /me 화면(프로필 카드: 이니셜·닉네임·이메일은 있을 때만, 로딩 자리표시, error.tsx 오류+다시 시도) + 로그아웃(Server Action → /login). 배포 주소에서 로그아웃 후 /library 입력 시 /login 이동 확인
- 2026-12-12 로그인 이동 규칙(src/lib/supabase/proxy.ts): 로그인 안 했으면 /login·/auth/ 외 모든 주소 → /login, 로그인했으면 /login → /. 배포 주소에서 시크릿 창·로그인 창 모두 확인. 로그인 상태에서 아직 없는 화면(/library 등)은 404가 정상
- 2026-12-12 구글 로그인: 로그인 화면에 구글 버튼(브랜드 가이드), Google Cloud 프로젝트·Google Auth Platform(외부, 테스트)·웹 애플리케이션 클라이언트, Supabase Google 설정. 배포 주소에서 로그인·profiles 이메일 저장 확인
- 2026-12-12 /login 화면 + 카카오 로그인: src/app/login, /auth/callback(코드→로그인 확정), src/proxy.ts(로그인 상태 새로 고침, getClaims), 임시 첫 화면에 'OO님으로 로그인됨'. 카카오 앱 비즈 앱 전환·동의항목 3개·Redirect URI 등록, Supabase Kakao·URL Configuration 설정. 배포 주소에서 카카오 로그인 성공, 새로고침 후 유지, profiles 자동 생성 확인
- 2026-12-12 profiles 테이블 + RLS(본인 행만 읽기·추가·수정·삭제), 가입 시 프로필 자동 생성 트리거(카카오·구글 이름→nickname), 계정 삭제 시 함께 삭제. SQL Editor에서 실행, 공개 키 조회로 테이블 존재·RLS 차단 확인
- 2026-12-12 화면 상태 부품: Skeleton(회색 자리표시)·LoadingState·EmptyState(안내+다음 행동)·ErrorState(이유+다시 시도). /preview에서 전환해 확인. build·lint 확인
- 2026-12-12 기본 부품: 버튼(주·보조·텍스트·위험, 로딩), 입력창(이름·오류 문구), 카드, 상단바 2종, 하단 탭, 하단 고정 버튼, 확인창, 알림 메시지(sonner). 앱 최대 폭 480px. 확인용 임시 화면 /preview, /preview/fixed (실제 화면이 생기면 삭제). UI.md Q3·Q4 결정. build·lint 확인
- 2026-12-12 테마 등록: src/app/globals.css에 UI.md 색 13개·글자 크기 6개(title, title-book, subtitle, stat, body, sub)·모서리 12px, shadcn 색 이름을 UI.md 색으로 연결, 글꼴 Noto Sans KR. UI.md Q1·Q2·Q5 결정 기록. build·lint 확인
- 2026-12-12 Vercel 첫 배포: 임시 첫 화면("독서 기록", 앱 이름 미정이라 임시), 탭 제목·lang=ko, Vercel에 GitHub 저장소 연결·Supabase URL·공개 키 환경변수 등록, 휴대폰에서 배포 주소 확인. main에 push하면 자동 배포
- 2026-12-12 Supabase 연결: 새 프로젝트(book-app, Seoul), @supabase/supabase-js·@supabase/ssr 설치, src/lib/supabase/client.ts·server.ts, .env에 URL·공개 키. 공개 키로 Supabase 응답 확인, build·lint 확인
- 2026-12-11 GitHub private 저장소(khklkim22-sudo/book-app) 연결, main push
- 2026-12-11 Next.js 16.5.1 프로젝트 초기 설정(TS, Tailwind 4, ESLint, App Router, src/, @/*) + shadcn/ui 초기화(base-nova, 부품 추가 없음). dev·build·lint 확인
- 2026-12-11 프로젝트 폴더를 C:\dev\book-app 으로 이동
- 2026-12-11 로컬 Git 저장소(main), .gitignore, 첫 커밋
- 2026-12-11 DECISIONS.md 저장소용 정리, PRD.md·UI.md·TECH_STACK.md·.env.example·CLAUDE.md 작성

## 참고 (초기 설정에서 알게 된 것)
- Anthropic API 키는 sk-ant-api03-으로 시작하는 100자 정도의 값이고, 만든 직후 창에서만 한 번 보인다(Copy 버튼으로 복사). 콘솔에 늘 보이는 apikey_…(키 ID)·wrkspc_…(워크스페이스 ID)는 키가 아니다. 키 확인은 요금 없는 모델 조회로 할 수 있음(2026-12-13)
- Vercel 환경변수를 추가·변경하면 Deployments에서 Redeploy해야 적용된다
- Supabase가 카카오에 요청하는 권한은 account_email·profile_image·profile_nickname(2026-12-12 authorize 주소로 확인). 카카오 동의항목에 없는 권한을 요청하면 KOE205 오류가 날 수 있음
- 카카오 책 검색 응답: 쪽수 칸이 없음, isbn은 "10자리 13자리"(한쪽만 있거나 빈 값도 있음), 표지는 https://search1.kakaocdn.net/... (2026-12-13 확인)
- cacheComponents가 켜져 있어 주소의 검색어(searchParams)·로그인 쿠키를 읽는 부분은 <Suspense> 안에 둬야 빌드가 된다. 검색어가 바뀔 때 자리표시를 다시 보이려면 <Suspense key={검색어}>
- 마이그레이션 적용 방법: supabase/migrations/의 새 파일 내용을 Supabase SQL Editor에 붙여 넣고 Run. 이미 실행한 파일은 다시 실행하지 않는다(테이블이 이미 있다는 오류가 남)
- 화면 상태: Next.js의 loading.tsx에는 LoadingState+Skeleton, error.tsx에는 ErrorState(onRetry에 retry)를 쓰면 된다. Next.js 16에서 error.tsx가 받는 이름은 reset이 아니라 retry
- 하단 탭이나 하단 고정 버튼이 있는 화면은 내용 맨 아래에 pb-21(84px) 여백을 둬야 내용이 가려지지 않는다
- 알림 메시지 띄우기: import { toast } from "sonner" 후 toast.success("저장했어요") / toast.error(...)
- 테마 이름 쓰는 법: 색은 bg-bg·text-text·text-text-sub·bg-primary처럼, 글자 크기는 text-title·text-body·text-sub처럼. 간격은 Tailwind 기본(p-1=4px, p-2=8px, p-4=16px, p-5=20px …)을 쓰되 UI.md 목록(4~32px)에 있는 값만
- Tailwind는 화면에서 쓴 테마 이름만 CSS에 넣는다. 아직 안 쓴 이름(progress 등)이 빌드 결과에 없는 것은 정상
- Next.js 16은 Tailwind를 PostCSS 대신 Turbopack 설정(next.config.ts)으로 연결한다. tailwind.config 파일 없음, 테마는 src/app/globals.css의 @theme에 등록
- next.config.ts에 cacheComponents·partialPrefetching이 기본으로 켜져 있음
- AGENTS.md는 Next.js가 자동으로 만들고 `next dev` 때 다시 써넣는 파일(AI 도구용 안내). 지우지 않고 커밋해 둠
- shadcn init은 button 부품을 자동으로 만들지만, 계획대로 지움(부품은 '공통 부품' 단계에서 UI.md 기준으로 추가)
- Supabase 로그인 상태 자동 새로 고침(proxy.ts, Next.js 16에서 middleware.ts의 새 이름)은 F1 로그인 단계에서 추가. 서버에서 로그인 확인은 getSession()이 아니라 getClaims() 사용(공식 문서)
- npm install 때 나오는 'ERESOLVE overriding peer dependency' 경고는 버전 호환 안내라 무시해도 됨

## 해결한 오류
- 2026-12-13 개발 서버에서 'Blocking Route ... unstable value Date.now() while prerendering'(첫 화면·서재·책 상세): Supabase가 로그인 만료 확인에 현재 시각을 읽는데, Next.js가 화면을 미리 만들어 보는 검사 단계에서 시각을 읽으면 경고를 띄움. src/lib/supabase/server.ts의 createClient에서 cookies() 다음에 await io()(next/cache)를 넣어 '여기부터는 요청 때마다 실행'으로 바꿔서 해결. 개발 중에만 보이던 경고(build는 통과)
- 2026-12-13 로컬에서 /books/[id]만 'Runtime WorkerExitError ... exited with code: 3221225794': 개발 서버를 이틀 넘게 켜 둬서 Windows가 보조 프로그램을 띄우지 못함(주소에 값이 들어가는 화면만 보조 프로그램이 필요). 개발 서버를 껐다 다시 켜서 해결. 그래도 나면 컴퓨터 재시작
- 2026-12-13 build 오류 'usePathname() in a Client Component outside of <Suspense>'(/books/[id]): 주소에 값이 들어가는 화면에서는 하단 탭의 현재 주소를 미리 알 수 없음. BottomTab 안에서 usePathname 쓰는 부분을 <Suspense>로 감싸서 해결(그 전까지 현재 탭 표시 없이 보임)
- 2026-12-13 로컬(localhost:3000)에서 로그인해도 다시 로그인 화면으로 감: Supabase Redirect URLs에 localhost가 없어 로그인 후 Site URL(배포 주소)로 돌아감. Authentication > URL Configuration > Redirect URLs에 http://localhost:3000/** 추가해서 해결(Site URL은 그대로)
- 2026-12-12 카카오 KOE205(설정하지 않은 동의항목): Supabase가 account_email·profile_image·profile_nickname을 항상 요청함. 카카오 앱을 비즈 앱으로 전환(앱 아이콘 등록 후 가능)하고 동의항목 3개 모두 설정해서 해결
- 2026-12-12 카카오 KOE006(등록하지 않은 리다이렉트 URI): Redirect URI는 키마다 따로 저장됨. Supabase Client ID에 넣은 키(REST API 키)와 같은 키 안에 https://oyaeyuwckfmwdkqusutk.supabase.co/auth/v1/callback 을 등록해서 해결
- 2026-12-12 Supabase 'Unsupported provider: provider is not enabled': Google 설정에 Client ID·Secret이 비어 있어 켜지지 않음. 값을 넣고 Save해서 해결
- 참고: 구글은 클라이언트 ID·리디렉션 URI를 로그인 전에 검사해서 로그인 화면이 열리면 그 둘은 맞는 것. 카카오는 키·동의항목·Redirect URI를 로그인한 뒤에 검사하므로, 고쳤는지는 실제로 로그인해 봐야 알 수 있음
