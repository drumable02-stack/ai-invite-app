import { useLocale } from "./Locale";
import React, { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  View,
  Text,
  Image,
  StyleSheet,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { logos } from "./logos";
import { type Service, guideFor, serviceName } from "./data/services";
import { c, st } from "./ui";

export function Examples({ service }: { service: Service }) {
  const { t: tr, language } = useLocale();
  const ref = useRef<ScrollView>(null);
  const [width, resize] = useState(0);
  const [page, setPage] = useState(0);
  const cards = guideFor(service, language).examples;
  const gap = 12;
  const cardWidth = Math.max(1, Math.min(260, width - 42));
  // Align the last card to the right, leaving the previous card in view.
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
            color={c.coral}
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
          {cards.map((card, i) => (
            <PhoneCard
              key={i}
              service={service}
              card={card}
              width={cardWidth}
              second={i === 1}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

type Example = ReturnType<typeof guideFor>["examples"][number];

function PhoneCard({
  service,
  card,
  width,
  second,
}: {
  service: Service;
  card: Example;
  width: number;
  second: boolean;
}) {
  const { language, t } = useLocale();
  const accent = second ? "#AC4228" : "#087956";
  const tint = second ? "#FFF4EB" : "#E6F9F0";
  return (
    <View
      style={{
        width,
        paddingHorizontal: 12,
        paddingVertical: 16,
        borderRadius: 18,
        backgroundColor: second ? "#FFE4D3" : "#D6F7E6",
        gap: 12,
      }}
    >
      <Text
        style={{
          color: c.ink,
          textAlign: "center",
          fontWeight: "800",
          fontSize: 18,
          lineHeight: 23,
          minHeight: 46,
          textAlignVertical: "center",
        }}
      >
        {card.title}
      </Text>
      <View style={styles.phone}>
        <View style={styles.line}>
          <Text style={{ fontSize: 10, fontWeight: "700" }}>9:41</Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="wifi" size={12} />
          <Ionicons name="battery-full" size={14} />
        </View>
        <View
          style={[
            styles.line,
            {
              justifyContent: "center",
              paddingBottom: 8,
              borderBottomWidth: 1,
              borderColor: c.line,
            },
          ]}
        >
          <Image
            source={logos[service.id]}
            style={{ width: 22, height: 22, borderRadius: 6 }}
          />
          <Text style={[styles.text, { fontWeight: "700", flexShrink: 1 }]}>
            {serviceName(service, language)}
          </Text>
        </View>
        <Text
          style={[
            styles.text,
            styles.bubble,
            {
              alignSelf: "flex-end",
              backgroundColor: accent,
              color: "white",
              borderBottomRightRadius: 3,
            },
          ]}
        >
          {card.prompt}
        </Text>
        <Text
          style={[
            styles.text,
            styles.bubble,
            {
              alignSelf: "flex-start",
              backgroundColor: c.bg,
              borderBottomLeftRadius: 3,
            },
          ]}
        >
          {card.reply}
        </Text>
        <View
          style={[
            styles.line,
            { backgroundColor: tint, padding: 9, borderRadius: 12 },
          ]}
        >
          <Ionicons name="checkmark-circle" color={accent} size={16} />
          <Text
            style={[styles.text, { flex: 1, fontWeight: "700", color: accent }]}
          >
            {card.summary}
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        <View
          style={[
            styles.line,
            { backgroundColor: c.bg, padding: 6, borderRadius: 20 },
          ]}
        >
          <Ionicons name="add-circle" color={c.muted} size={16} />
          <Text style={{ flex: 1, color: c.muted, fontSize: 11 }}>
            {t("messagePlaceholder")}
          </Text>
          <Ionicons name="arrow-up-circle" size={18} color={accent} />
        </View>
        <View
          style={{
            width: 56,
            height: 3,
            backgroundColor: c.ink,
            borderRadius: 2,
            alignSelf: "center",
          }}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  phone: {
    flexGrow: 1,
    backgroundColor: c.card,
    borderRadius: 24,
    padding: 11,
    gap: 8,
    boxShadow: "0 4px 10px rgba(24,40,62,0.13)",
  },
  line: { flexDirection: "row", alignItems: "center", gap: 5 },
  text: { fontSize: 12, lineHeight: 17, color: c.ink },
  bubble: { padding: 9, maxWidth: "94%", borderRadius: 12 },
});
