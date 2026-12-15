import { catalog, type Language } from "../i18n";
// Set home and allowed domains after confirming each provider.
export type Service = {
  id: keyof typeof catalog.en.guides;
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

export function serviceName(s: Service, language: Language) {
  return language === "ko" ? s.name : s.en;
}
export function guideFor(s: Service, language: Language) {
  return catalog[language].guides[s.id];
}
