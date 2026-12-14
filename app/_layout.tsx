import React from "react";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { Provider } from "../src/store";
import { c } from "../src/ui";
export default function Layout() {
  return (
    <Provider>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: c.mint,
          tabBarInactiveTintColor: c.muted,
          tabBarStyle: { backgroundColor: c.bg, borderTopColor: c.line },
        }}
      >
        {(["search", "add-circle-outline", "person-outline"] as const).map(
          (icon, i) => (
            <Tabs.Screen
              key={icon}
              name={["index", "add", "mine"][i]}
              options={{
                title: ["초대장 찾기", "초대장 등록", "내 초대장"][i],
                tabBarIcon: ({ color }) => (
                  <Ionicons name={icon} color={color} size={24} />
                ),
              }}
            />
          ),
        )}
      </Tabs>
    </Provider>
  );
}
