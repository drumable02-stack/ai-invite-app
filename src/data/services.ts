// Set home and allowed domains after confirming each provider.
export type Service = {
  id: keyof typeof guides;
  name: string;
  en: string;
  status: string;
  stock: number;
  home?: string;
  domains?: string[];
};
export const services: Service[] = (
  [
    ["pickle", "피클", "Pickle", "HOT", 8],
    ["muse", "메타 뮤즈", "Muse", "NEW", 5],
    ["duet", "클로드 듀엣", "Claude Duet", "HOT", 3],
    ["guest", "클로드 게스트패스", "Claude Guest Pass", "HOT", 10],
    ["manus", "마누스", "Manus", "NEW", 7, "https://manus.im", ["manus.im"]],
    ["cue", "큐", "Cue", "NEW", 3],
    ["crack", "크랙", "Crack", "HOT", 4],
    ["dream", "드림랜더", "Dream Render", "NEW", 6],
    ["aside", "어사이드", "Aside", "NEW", 2],
    ["vooy", "보이지", "vooy", "NEW", 3],
    ["keyring", "키링", "Keyring", "HOT", 9],
    ["pally", "팰리", "Pally", "NEW", 3],
    ["instinct", "인스팅트", "Instinct", "NEW", 5],
  ] as const
).map(([id, name, en, status, stock, home, domains]) => ({
  id,
  name,
  en,
  status,
  stock,
  home,
  domains: domains && [...domains],
}));

// Language labels describe the app interface, not the languages spoken by the model.
export const guides = {
  pickle: {
    summary: "전화, 쇼핑 주문, 식당 예약을 대신해요.",
    features: "전화 대행 · 주문 · 예약",
    languages: "한국어, 영어 등 5개",
    join: "피클 앱에서 초대 코드 사용",
  },
  muse: {
    summary: "메일을 정리하고 식당 예약을 도와줘요.",
    features: "메일 관리 · 식당 예약 · 예산 추적",
    languages: "한국어, 영어 등 46개",
    join: "Meta Muse 앱에서 초대 확인",
  },
  duet: {
    summary: "아침마다 할 일과 회의 준비를 정리해요.",
    features: "아침 브리핑 · 회의 준비",
    languages: "한국어, 영어 등 32개",
    join: "Claude 계정으로 Duet 연결",
  },
  guest: {
    summary: "글쓰기와 복잡한 문제 풀이를 도와줘요.",
    features: "글쓰기 · 자료 조사 · 코딩",
    languages: "한국어, 영어 등 32개",
    join: "클로드 계정으로 게스트패스 사용",
  },
  manus: {
    summary: "자료를 분석해 보고서로 만들어요.",
    features: "웹 조사 · 스프레드시트 분석 · 보고서 제작",
    languages: "한국어, 영어 등 22개",
    join: "초대 링크 열기 또는 코드 사용",
  },
  cue: {
    summary: "연결한 앱으로 여행과 일정을 계획해요.",
    features: "여행 계획 · 일정 관리 · 학습 지원",
    languages: "한국어, 영어 등 23개",
    join: "무료 계정 생성 후 로그인해 초대 코드 입력",
  },
  crack: {
    summary: "캐릭터와 대화하며 이야기를 만들어요.",
    features: "캐릭터 제작 · 이야기 채팅",
    languages: "한국어",
    join: "크랙 앱에서 초대 확인",
  },
  dream: {
    summary: "대본과 사진으로 제품 영상을 만들어요.",
    features: "영상 제작 · 장면 편집",
    languages: "한국어, 영어 등 (웹 화면)",
    join: "공식 웹사이트에서 로그인",
  },
  aside: {
    summary: "여러 웹사이트에서 업무를 처리해요.",
    features: "웹 탐색 · 자료 수집 · 업무 자동화",
    languages: "공식 사이트에서 확인",
    join: "어사이드 브라우저 설치 후 확인",
  },
  vooy: {
    summary: "메신저로 맛집과 이동 경로를 찾아줘요.",
    features: "장소 추천 · 동선 계획",
    languages: "한국어, 영어, 일본어",
    join: "vooy 앱에서 초대 확인",
  },
  keyring: {
    summary: "채팅으로 부탁한 일을 대신 처리해요.",
    features: "전화 문의 · 구독 정리 · 예약",
    languages: "한국어",
    join: "키링 앱에서 초대 확인",
  },
  pally: {
    summary: "메신저에서 메일과 일정을 관리해요.",
    features: "메일 관리 · 일정 · 알림",
    languages: "공식 사이트에서 확인",
    join: "iMessage, WhatsApp 또는 Telegram으로 시작",
  },
  instinct: {
    summary: "식당 예약과 항공편, 숙소 찾기를 도와요.",
    features: "식당 예약 · 여행 준비",
    languages: "공식 사이트에서 확인",
    join: "웹 로그인 후 Signal, Telegram 등으로 이용",
  },
};
