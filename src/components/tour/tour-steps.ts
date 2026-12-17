// 따라 하기(PRD F20) 단계 정의. 누를 곳은 data-tour="이름" 표시로 찾는다
export type TourStepDef = {
  /** 이 단계가 보이는 화면 주소(여러 개면 그중 하나). 다른 화면이면 따라 하기를 잠시 감춘다 */
  path: string | string[];
  /** 밝게 뚫을 곳(data-tour 이름). 같은 이름이 여러 개면 첫 번째 */
  target: string;
  /** 말풍선 글 */
  text: string;
  /** 이 주소로 옮겨 가면 다음 단계로 */
  nextOnPath?: string;
  /** 이 이름의 부품이 화면에 나타나면 다음 단계로 */
  nextOnTarget?: string;
  /** 말풍선에 [다음] 버튼. 밝게 뚫린 입력 칸에 한 글자 이상 쓰면 누를 수 있고, 쓴 뒤 칸 밖을 눌러도 다음으로 */
  nextButton?: boolean;
};

export const TOUR_TOTAL = 6;

export const TOUR_STEPS: Record<number, TourStepDef> = {
  1: {
    path: "/",
    target: "home-search",
    text: "먼저 읽고 있는 책을 담아 볼까요?",
    nextOnPath: "/library/search",
  },
  2: {
    path: "/library/search",
    target: "search-input",
    text: "책 제목을 써 보세요. 다 쓰면 검색을 눌러요.",
    nextOnTarget: "add-book",
  },
  // 담으면 book-result-item.tsx가 4단계로 넘긴다
  3: {
    path: "/library/search",
    target: "add-book",
    text: "읽고 있는 책 옆의 [담기]를 눌러요.",
  },
  // 홈에서 책은 있고 기록이 없으면 여기서부터 시작한다(home-first-steps.tsx)
  4: {
    path: ["/library/search", "/"],
    target: "add-note",
    text: "이제 마음에 남은 문장을 남겨 볼까요?",
    nextOnPath: "/notes/new",
  },
  5: {
    path: "/notes/new",
    target: "quote-input",
    text: "책에서 마음에 남은 문장을 적어 보세요.",
    nextButton: true,
  },
  // 저장되면 note-form.tsx가 끝(TOUR_END)으로 넘긴다. 실패하면 이 단계에 머문다
  6: {
    path: "/notes/new",
    target: "save-note",
    text: "저장하면 첫 기록이 완성돼요.",
  },
};

/** 끝 말풍선 단계: 저장 뒤 열리는 화면 가운데에 "첫 기록을 남겼어요!" + [시작하기] */
export const TOUR_END = TOUR_TOTAL + 1;

/** 따라 하는 동안 검색창에 보일 흐린 예시 글자 */
export const TOUR_SEARCH_PLACEHOLDER = "예: 데미안";

/** 따라 하는 동안 밑줄 문장 칸에 보일 흐린 예시 글자 */
export const TOUR_QUOTE_PLACEHOLDER = "예: 새는 알에서 나오려고 투쟁한다.";
