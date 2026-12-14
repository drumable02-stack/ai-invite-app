import { useSafeAreaInsets } from "react-native-safe-area-context";
import React from "react";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { Provider } from "../src/store";
import { c } from "../src/ui";
export default function Layout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Provider>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarLabelStyle: { fontSize: 11, lineHeight: 16 },
          tabBarActiveTintColor: c.blue,
          tabBarInactiveTintColor: c.muted,
          tabBarStyle: {
            height: 64 + bottom,
            paddingBottom: bottom + 3,
            paddingTop: 1,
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
                title: ["초대장 받기", "초대장 등록", "내 초대장"][i],
                tabBarIcon: ({ color }) => (
                  <Ionicons name={icon} color={color} size={22} />
                ),
              }}
            />
          ),
        )}
      </Tabs>
    </Provider>
  );
}
