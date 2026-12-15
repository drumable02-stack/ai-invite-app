import { useLocale } from "./Locale";
import React from "react";
import { Platform, Text, View, Image } from "react-native";
import Constants from "expo-constants";
import { preset } from "./config/appPreset";
export const demo =
  !process.env.EXPO_PUBLIC_SUPABASE_URL ||
  !process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const mock =
  demo ||
  Platform.OS !== "android" ||
  Constants.executionEnvironment === "storeClient";
// Expo Go and web do not include the native SDK.
const sdk: typeof import("react-native-google-mobile-ads") | null = mock
  ? null
  : // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("react-native-google-mobile-ads");
export function Banner() {
  const { t: tr } = useLocale();
  const c = preset.colors;
  return (
    <View
      style={{
        height: 66,
        width: "100%",
        borderTopColor: c.line,
        borderTopWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: c.card,
      }}
    >
      {sdk ? (
        <>
          <Text
            style={{
              color: c.muted,
              fontSize: 9,
              fontWeight: "700",
              backgroundColor: c.bg,
              lineHeight: 12,
              paddingHorizontal: 4,
              borderRadius: 3,
            }}
          >
            {tr("ad")}
          </Text>
          <sdk.BannerAd
            unitId={process.env.EXPO_PUBLIC_BANNER || sdk.TestIds.BANNER}
            size={sdk.BannerAdSize.BANNER}
          />
        </>
      ) : (
        <View
          style={{
            width: "100%",
            maxWidth: 520,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Image
            source={require("../assets/icon.png")}
            style={{ width: 44, height: 44, borderRadius: 12 }}
          />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: c.ink, fontSize: 12, fontWeight: "600" }}>
              {tr("banner")}
            </Text>
            <Text style={{ color: c.muted, fontSize: 10 }}>
              {tr("brand")} · {tr("testAd")}
            </Text>
          </View>
          <Text
            style={{
              color: c.muted,
              fontSize: 10,
              fontWeight: "700",
              borderWidth: 1,
              borderColor: c.line,
              paddingHorizontal: 5,
              paddingVertical: 2,
              borderRadius: 5,
            }}
          >
            {tr("ad")}
          </Text>
        </View>
      )}
    </View>
  );
}
export async function showAd() {
  if (!sdk) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return true;
  }
  const {
    RewardedAd,

    TestIds,
    AdEventType,
    RewardedAdEventType,
  } = sdk;
  await sdk.default().initialize();
  return new Promise<boolean>((resolve) => {
    let earned = false;
    const ad = RewardedAd.createForAdRequest(
      process.env.EXPO_PUBLIC_REWARD || TestIds.REWARDED,
    );
    const timeout = setTimeout(() => finish(false), 20000);
    function finish(ok: boolean) {
      clearTimeout(timeout);
      ad.removeAllListeners();
      resolve(ok);
    }
    function listen({ type }: { type: string }) {
      if (type === AdEventType.ERROR) finish(false);
      if (type === RewardedAdEventType.EARNED_REWARD) earned = true;
      if (type === AdEventType.CLOSED) finish(earned);
      if (type === RewardedAdEventType.LOADED) {
        clearTimeout(timeout);
        ad.show().catch(() => finish(false));
      }
    }
    ad.addAdEventsListener(listen);
    ad.load();
  });
}
