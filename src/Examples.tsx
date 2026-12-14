import React, { useRef, useState } from "react";
import { Pressable, ScrollView, View, Text, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { examples, Service } from "./data/services";
import { c, st } from "./ui";

export function Examples({ service }: { service: Service }) {
  const ref = useRef<ScrollView>(null);
  const [width, resize] = useState(0);
  const [page, setPage] = useState(0);
  const cards = examples[service.id];
  const step = Math.max(1, width - 16);
  return (
    <View
      style={{ gap: 8 }}
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
    >
      <View style={[st.row, { justifyContent: "space-between" }]}>
        <Text style={st.sub}>활용 예시 · 대화로 보기</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={page ? "이전 예시" : "다음 예시"}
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
          contentContainerStyle={{ gap: 10, paddingRight: 26 }}
        >
          {cards.map(([title, request, result], i) => (
            <View
              key={title}
              style={[
                styles.card,
                {
                  width: step - 10,
                  backgroundColor: i ? "#E2F7EF" : "#E9EFFF",
                },
              ]}
            >
              <Text style={styles.title}>{title}</Text>
              <View style={styles.question}>
                <Text style={[styles.body, { color: "white" }]}>{request}</Text>
              </View>
              <View style={styles.answer}>
                <Text
                  style={{
                    color: i ? "#06735B" : "#285BBC",
                    fontSize: 12,
                    fontWeight: "700",
                  }}
                >
                  {service.name}
                </Text>
                <Text style={styles.body}>{result}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  card: { padding: 15, gap: 12, borderRadius: 18 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: "700", color: c.ink },
  body: { fontSize: 13, lineHeight: 20, color: c.ink },
  question: {
    alignSelf: "flex-end",
    maxWidth: "88%",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    backgroundColor: "#2866D2",
  },
  answer: {
    alignSelf: "flex-start",
    maxWidth: "94%",
    padding: 13,
    gap: 5,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    backgroundColor: c.card,
  },
});
