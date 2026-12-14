// Set home and allowed domains after confirming each provider.
export type Service = {
  id: keyof typeof descriptions;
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

export const descriptions = {
  pickle: "나만의 가상 비서",
  muse: "아이디어와 창작 도우미",
  duet: "클로드와 함께하는 작업",
  guest: "클로드 체험 초대권",
  manus: "여러 단계의 업무 도우미",
  cue: "대화로 찾는 답변",
  crack: "캐릭터와 나누는 대화",
  dream: "상상을 그림으로 표현",
  aside: "곁에서 돕는 작업 비서",
  vooy: "여행과 일정 도우미",
  keyring: "개인 정보를 연결하는 비서",
  pally: "친구와 소통하는 도우미",
  instinct: "맞춤 추천 도우미",
};
