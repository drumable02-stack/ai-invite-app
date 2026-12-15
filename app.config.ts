import "tsx/cjs";
import type { ConfigContext, ExpoConfig } from "expo/config";
import { preset } from "./src/config/appPreset";
import type { Language } from "./src/i18n";

const names: Record<Language, string> = {
  en: "AI Invite",
  ko: preset.name,
  ja: "AI招待まとめ",
  zh: "AI邀请码",
  es: "AI Invites",
  fr: "AI Invites",
  de: "AI Einladung",
  ru: "AI Инвайт",
};

export default function configure({ config }: ConfigContext): ExpoConfig {
  return {
    ...config,
    name: names.en,
    locales: Object.fromEntries(
      Object.entries(names).map(([code, name]) => [
        code,
        { android: { app_name: name }, ios: { CFBundleDisplayName: name } },
      ]),
    ),
    slug: config.slug!,
    android: {
      ...config.android,
      adaptiveIcon: {
        ...config.android?.adaptiveIcon,
        backgroundColor: preset.colors.bg,
      },
    },
  };
}
