// 따라 하기(PRD F20) 단계 정의. 누를 곳은 data-tour="이름" 표시로 찾는다
export type TourStepDef = {
  /** 이 단계가 보이는 화면 주소. 다른 화면이면 따라 하기를 잠시 감춘다 */
  path: string;
  /** 밝게 뚫을 곳(data-tour 이름). 같은 이름이 여러 개면 첫 번째 */
  target: string;
  /** 말풍선 글 */
  text: string;
  /** 이 주소로 옮겨 가면 다음 단계로 */
  nextOnPath?: string;
  /** 이 이름의 부품이 화면에 나타나면 다음 단계로 */
  nextOnTarget?: string;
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
  // 4~6단계는 F20 체크리스트 3번에서
};

/** 따라 하는 동안 검색창에 보일 흐린 예시 글자 */
export const TOUR_SEARCH_PLACEHOLDER = "예: 데미안";
