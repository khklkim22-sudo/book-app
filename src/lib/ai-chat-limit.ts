// AI 대화 하루 사용 한도: 한 사람당 하루 5회, 새벽 4시 기준 (PRD F9, DECISIONS.md 2026-12-15)
// 화면("오늘 N회 남음")과 서버의 횟수 확인(use_ai_chat 함수에 넘김)이 같은 값을 쓴다
export const AI_CHAT_DAILY_LIMIT = 5;

// 질문 최대 글자 수 (PRD F9 입력창 최대 500자). 입력창·주소로 채우는 질문·서버 확인이 같은 값을 쓴다
export const AI_CHAT_MAX_QUESTION = 500;
