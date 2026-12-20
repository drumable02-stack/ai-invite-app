import pt from "./locales/pt.json";
import ko from "./locales/ko.json";
import en from "./locales/en.json";
import ja from "./locales/ja.json";
import zh from "./locales/zh.json";
import es from "./locales/es.json";
import de from "./locales/de.json";
import fr from "./locales/fr.json";
import ru from "./locales/ru.json";

export const languageNames = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  zh: "简体中文",
  es: "Español",
  de: "Deutsch",
  fr: "Français",
  ru: "Русский",
};
export type Language = keyof typeof languageNames;
export const languages = Object.keys(languageNames) as Language[];
export const catalog = { ko, en, ja, zh, es, de, fr, ru } satisfies Record<
  Language,
  typeof en
>;
export type Key = keyof typeof en.ui;

export function matchLanguage(locale?: string): Language {
  const tag = locale?.trim().toLowerCase().split(/[-_]/)[0];
  return languages.find((l) => l === tag) ?? "en";
}
export function deviceLocale(): string {
  try {
    const browser =
      typeof navigator !== "undefined" ? navigator.language : undefined;
    return browser || Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return "en";
  }
}
export function resolveLocale(saved: string | null, device = deviceLocale()) {
  const selected = languages.find((l) => l === saved);
  const language = selected ?? matchLanguage(device);
  // Portuguese is available for the Muse notice only. Explicit choices win.
  const museJoin =
    !selected && /^pt(?:[-_]|$)/i.test(device)
      ? pt.guides.muse.join
      : catalog[language].guides.muse.join;
  return { language, museJoin };
}

export function translator(language: Language) {
  const numbers = new Intl.NumberFormat(language);
  return (key: Key, params: Record<string, string | number> = {}) =>
    (catalog[language].ui[key] ?? en.ui[key]).replace(
      /\{(\w+)\}/g,
      (_, name) => {
        const v = params[name];
        return typeof v === "number" ? numbers.format(v) : v;
      },
    );
}

// The deployed RPC and local validators return these stable Korean messages.
const errors: Record<string, Key> = {
  DAILY_LIMIT: "dailyLimit",
  "로그인이 필요합니다": "network",
  "익명 세션이 필요해요.": "network",
  "잘못된 링크 또는 코드": "invalid",
  "초대 링크나 코드와 공유 횟수를 확인해 주세요.": "invalid",
  "받을 초대장이 없어요.": "unavailable",
  "신고 불가 또는 중복 신고": "dupReport",
  "변경 권한 없음": "denied",
  "신고로 정지된 초대장": "stopped",
  "지원하지 않는 요청": "denied",
  "이미 등록했거나 받은 초대장이에요.": "dup",
  "광고를 끝까지 봐야 제안을 보낼 수 있어요.": "adFail",
};
export function errorKey(error: unknown, fallback: Key = "network"): Key {
  if (!(error instanceof Error)) return fallback;
  const msg = error.message;
  if (Object.prototype.hasOwnProperty.call(errors, msg)) return errors[msg];
  return (
    (Object.keys(ko.ui) as Key[]).find((k) => ko.ui[k] === msg) ?? fallback
  );
}
