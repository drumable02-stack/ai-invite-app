import { useLocale } from "./Locale";
import React, { useRef, useState } from "react";
import { Pressable, ScrollView, View, Text, Image } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { exampleImages } from "./data/exampleImages";
import { type Service, guideFor, serviceName } from "./data/services";
import { c, st } from "./ui";

export function Examples({ service }: { service: Service }) {
  const { t: tr, language } = useLocale();
  const ref = useRef<ScrollView>(null);
  const [width, resize] = useState(0);
  const [page, setPage] = useState(0);
  const cards = exampleImages[service.id];
  const gap = 12;
  const cardWidth = Math.max(1, Math.min(260, width - 42));
  // Align the last image to the right, leaving the previous card in view.
  const step = Math.max(1, 2 * cardWidth + gap - width);
  return (
    <View
      style={{ gap: 8, width: "100%", maxWidth: 318, alignSelf: "center" }}
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
    >
      <View style={[st.row, { justifyContent: "space-between" }]}>
        <Text style={st.sub}>{tr("examples")}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={page ? tr("prev") : tr("next")}
          hitSlop={8}
          style={[st.row, { gap: 4 }]}
          onPress={() =>
            ref.current?.scrollTo({ x: page ? 0 : step, animated: true })
          }
        >
          <Text style={{ fontSize: 12, color: c.muted }}>{page + 1} / 2</Text>
          <Ionicons
            name={page ? "chevron-back-circle" : "chevron-forward-circle"}
            size={23}
            color={c.blue}
          />
        </Pressable>
      </View>
      {width > 0 && (
        <ScrollView
          ref={ref}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          scrollEventThrottle={32}
          onScroll={(e) =>
            setPage(e.nativeEvent.contentOffset.x >= step / 2 ? 1 : 0)
          }
          contentContainerStyle={{ gap }}
        >
          {cards.map(({ source, label }, i) =>
            language === "ko" ? (
              <Image
                key={i}
                source={source}
                accessible
                accessibilityLabel={
                  serviceName(service, language) +
                  " " +
                  tr("examples") +
                  " " +
                  (i + 1) +
                  ". " +
                  label
                }
                resizeMode="contain"
                style={{
                  width: cardWidth,
                  height: (cardWidth * 880) / 640,
                  borderRadius: 16,
                }}
              />
            ) : (
              <View
                key={i}
                style={{
                  width: cardWidth,
                  borderRadius: 16,
                  padding: 16,
                  gap: 16,
                  backgroundColor: i ? "#E2F7EF" : "#E9EFFF",
                }}
              >
                <Text style={{ fontSize: 15, color: c.ink, fontWeight: "700" }}>
                  {service.en} · {i + 1}
                </Text>
                <Text
                  style={{
                    backgroundColor: c.card,
                    borderRadius: 14,
                    padding: 14,
                    fontSize: 15,
                    lineHeight: 22,
                    color: c.ink,
                  }}
                >
                  “{guideFor(service, language).examples[i]}”
                </Text>
              </View>
            ),
          )}
        </ScrollView>
      )}
    </View>
  );
}
