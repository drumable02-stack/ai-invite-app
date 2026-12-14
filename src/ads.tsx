import React from "react";
import { Platform, Text } from "react-native";
import Constants from "expo-constants";
import { preset } from "./config/appPreset";
const mock =
  Platform.OS !== "android" || Constants.executionEnvironment === "storeClient";
// Expo Go and web do not include the native SDK.
const sdk: typeof import("react-native-google-mobile-ads") | null = mock
  ? null
    // eslint-disable-next-line @typescript-eslint/no-require-imports
  : require("react-native-google-mobile-ads");
export function Banner() {
  if (!sdk)
    return (
      <Text
        style={{
          color: preset.colors.muted,
          textAlign: "center",
          padding: 6,
          fontSize: 11,
        }}
      >
        AD · 테스트 배너
      </Text>
    );
  return (
    <sdk.BannerAd
      unitId={process.env.EXPO_PUBLIC_BANNER || sdk.TestIds.BANNER}
      size={sdk.BannerAdSize.BANNER}
    />
  );
}
export async function showAd(reward = false) {
  if (!sdk) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return true;
  }
  const {
    RewardedAd,
    InterstitialAd,
    TestIds,
    AdEventType,
    RewardedAdEventType,
  } = sdk;
  await sdk.default().initialize();
  return new Promise<boolean>((resolve) => {
    let earned = false;
    const ad = reward
      ? RewardedAd.createForAdRequest(
          process.env.EXPO_PUBLIC_REWARD || TestIds.REWARDED,
        )
      : InterstitialAd.createForAdRequest(
          process.env.EXPO_PUBLIC_INTERSTITIAL || TestIds.INTERSTITIAL,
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
      if (type === AdEventType.CLOSED) finish(!reward || earned);
      if (type === AdEventType.LOADED || type === RewardedAdEventType.LOADED) {
        clearTimeout(timeout);
        ad.show().catch(() => finish(false));
      }
    }
    if (ad instanceof RewardedAd) ad.addAdEventsListener(listen);
    else ad.addAdEventsListener(listen);
    ad.load();
  });
}
