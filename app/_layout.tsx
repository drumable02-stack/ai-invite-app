import { useLocale, LocaleProvider } from "../src/Locale";
import { View } from "react-native";
import { Banner } from "../src/ads";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React from "react";
import { Tabs } from "expo-router";
import Icons from "@expo/vector-icons/MaterialCommunityIcons";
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
              tabBarActiveTintColor: c.coral,
              tabBarInactiveTintColor: c.muted,
              tabBarStyle: {
                height: 62,
                paddingBottom: 4,
                paddingTop: 2,
                backgroundColor: c.card,
                borderTopColor: "#EAE2D8",
                borderTopWidth: 1,
              },
            }}
          >
            {(
              [
                "ticket-confirmation-outline",
                "plus-box-outline",
                "ticket-account",
              ] as const
            ).map((icon, i) => (
              <Tabs.Screen
                key={icon}
                name={["index", "add", "mine"][i]}
                options={{
                  title: [tr("homeTab"), tr("addTab"), tr("mine")][i],
                  tabBarIcon: ({ color, focused }) => (
                    <View
                      style={{
                        alignItems: "center",
                        width: 48,
                        height: 34,
                        justifyContent: "center",
                      }}
                    >
                      {focused && (
                        <View
                          style={{
                            position: "absolute",
                            top: -3,
                            width: 34,
                            height: 4,
                            borderBottomLeftRadius: 4,
                            borderBottomRightRadius: 4,
                            backgroundColor: c.coral,
                          }}
                        />
                      )}
                      <Icons
                        name={focused ? "ticket-confirmation" : icon}
                        color={color}
                        size={25}
                      />
                    </View>
                  ),
                }}
              />
            ))}
          </Tabs>
        </View>
        <View style={{ paddingBottom: bottom, backgroundColor: c.card }}>
          <Banner />
        </View>
      </View>
    </Provider>
  );
}
