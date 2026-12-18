import { catalog, type Language } from "../i18n";
// Set home and allowed domains after confirming each provider.
export type Service = {
  id: keyof typeof catalog.en.guides;
  name: string;
  en: string;
  status: string;
  stock: number;
  home: string;
  domains: string[];
};
export const services: Service[] = (
  [
    [
      "pickle",
      "피클",
      "Pickle",
      "HOT",
      8,
      "https://pickle.com",
      ["pickle.com"],
    ],
    [
      "muse",
      "메타 뮤즈",
      "Muse",
      "NEW",
      5,
      "https://muse.ai",
      ["muse.ai", "meta.com", "ai.meta.com", "muse.meta.com"],
    ],
    [
      "duet",
      "클로드 듀엣",
      "Claude Duet",
      "HOT",
      3,
      "https://claude.ai",
      ["claude.ai"],
    ],
    [
      "guest",
      "클로드 게스트패스",
      "Claude Guest Pass",
      "HOT",
      10,
      "https://claude.ai",
      ["claude.ai"],
    ],
    ["manus", "마누스", "Manus", "NEW", 7, "https://manus.im", ["manus.im"]],
    ["cue", "큐", "Cue", "NEW", 3, "https://cue.im", ["cue.im"]],
    [
      "crack",
      "크랙",
      "Crack",
      "HOT",
      4,
      "https://crack.wrtn.ai",
      ["crack.wrtn.ai", "wrtn.ai"],
    ],
    [
      "dream",
      "드림랜더",
      "Dream Render",
      "NEW",
      6,
      "https://dreamrender.com",
      ["dreamrender.com"],
    ],
    [
      "aside",
      "어사이드",
      "Aside",
      "NEW",
      2,
      "https://aside.com",
      ["aside.com"],
    ],
    ["vooy", "보이지", "vooy", "NEW", 3, "https://vooy.com", ["vooy.com"]],
    [
      "keyring",
      "키링",
      "Keyring",
      "HOT",
      9,
      "https://agentic.shopport.ai/keyring/landing",
      ["agentic.shopport.ai"],
    ],
    ["pally", "팰리", "Pally", "NEW", 3, "https://pally.com", ["pally.com"]],
    [
      "instinct",
      "인스팅트",
      "Instinct",
      "NEW",
      5,
      "https://instinct.com",
      ["instinct.com"],
    ],
    [
      "momo",
      "모모 AI",
      "Momo AI",
      "NEW",
      5,
      "https://usemomo.ai/kr",
      ["usemomo.ai"],
    ],
    [
      "bird",
      "네이버 버드",
      "NAVER Bird",
      "NEW",
      6,
      "https://bird.naver.com",
      ["bird.naver.com", "naver.com"],
    ],
    [
      "click",
      "클릭",
      "Click",
      "NEW",
      4,
      "https://clickapp.io",
      ["app.clickapp.io", "clickapp.io"],
    ],
  ] as const
).map(([id, name, en, status, stock, home, domains]) => ({
  id,
  name,
  en,
  status,
  stock,
  home,
  domains: [...domains],
}));

export function serviceName(s: Service, language: Language) {
  return language === "ko" ? s.name : s.en;
}
export function guideFor(s: Service, language: Language) {
  return catalog[language].guides[s.id];
}
