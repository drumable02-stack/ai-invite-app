import "tsx/cjs";
import type { ConfigContext, ExpoConfig } from "expo/config";
import { preset } from "./src/config/appPreset";
export default function configure({ config }: ConfigContext): ExpoConfig {
  return {
    ...config,
    name: preset.name,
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
