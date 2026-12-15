import { useLocale, LocaleProvider } from "../src/Locale";
import { View } from "react-native";
import { Banner } from "../src/ads";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React from "react";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { Provider } from "../src/store";
import { c } from "../src/ui";
export default function Layout() {
  return (
    <LocaleProvider>
      <Navigation />
    </LocaleProvider>
  );
}
function Navigation() {
  const { t: tr } = useLocale();
  const { bottom } = useSafeAreaInsets();
  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: c.card }}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <Tabs
            screenOptions={{
              headerShown: false,
              tabBarLabelStyle: { fontSize: 11, lineHeight: 16, flexShrink: 1 },
              tabBarActiveTintColor: c.blue,
              tabBarInactiveTintColor: c.muted,
              tabBarStyle: {
                height: 62,
                paddingBottom: 4,
                paddingTop: 2,
                backgroundColor: c.card,
                borderTopColor: c.line,
              },
            }}
          >
            {(["search", "add-circle-outline", "person-outline"] as const).map(
              (icon, i) => (
                <Tabs.Screen
                  key={icon}
                  name={["index", "add", "mine"][i]}
                  options={{
                    title: [tr("get"), tr("share"), tr("mine")][i],
                    tabBarIcon: ({ color }) => (
                      <Ionicons name={icon} color={color} size={22} />
                    ),
                  }}
                />
              ),
            )}
          </Tabs>
        </View>
        <View style={{ paddingBottom: bottom, backgroundColor: c.card }}>
          <Banner />
        </View>
      </View>
    </Provider>
  );
}
