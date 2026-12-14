import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Page, Heading, Btn, c, st, Receipt } from "../src/ui";
import { preset, Filter } from "../src/config/appPreset";
import { services } from "../src/data/services";
import { available, matches } from "../src/model";
import { useStore } from "../src/store";
export default function Find() {
  const { rows, run } = useStore();
  const [q, search] = useState(""),
    [filter, set] = useState<Filter>("all");
  const list = services
    .map((s) => {
      const all = rows.filter((t) => t.service === s.id && !t.mine);
      const left = all.reduce(
        (n, t) => n + (available(t) && !t.received ? t.left : 0),
        0,
      );
      return {
        s,
        left,
        total: all.reduce((n, t) => n + t.total, 0),
        received: all.filter((t) => t.received),
      };
    })
    .filter(
      ({ s, left }) =>
        (s.name + s.en).toLowerCase().includes(q.trim().toLowerCase()) &&
        matches(filter, s.status, left),
    );
  return (
    <Page guide="AI 고르고 광고 보면 초대장을 받을 수 있어요">
      <View
        style={[
          st.row,
          { backgroundColor: c.card, paddingHorizontal: 16, borderRadius: 16 },
        ]}
      >
        <Ionicons name="search" size={21} color={c.muted} />
        <TextInput
          style={[
            st.input,
            { backgroundColor: c.card, flex: 1, paddingHorizontal: 0 },
          ]}
          placeholder="어떤 AI를 찾으세요?"
          placeholderTextColor={c.muted}
          value={q}
          onChangeText={search}
        />
        {!!q && (
          <Pressable
            accessibilityLabel="검색어 지우기"
            onPress={() => search("")}
          >
            <Ionicons name="close-circle" size={21} color={c.muted} />
          </Pressable>
        )}
      </View>
      <View style={[st.row, { gap: 6 }]}>
        {(Object.keys(preset.categories) as Filter[]).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: key === filter }}
            onPress={() => set(key)}
            style={{
              borderRadius: 22,
              paddingHorizontal: 13,
              paddingVertical: 11,
              backgroundColor: key === filter ? c.ink : c.card,
            }}
          >
            <Text
              style={{
                fontWeight: "600",
                color: key === filter ? c.card : c.muted,
              }}
            >
              {preset.categories[key]}
            </Text>
          </Pressable>
        ))}
      </View>
      {!list.length && <Text style={st.sub}>조건에 맞는 AI가 없어요.</Text>}
      {list.map(({ s, left, total, received }) => (
        <View key={s.id} style={st.card}>
          <Heading {...{ s, left, total }} />
          {received.map((t) => (
            <Receipt key={t.id} {...{ s, t }} />
          ))}
          {left > 0 ? (
            <Btn
              active
              title="광고 보고 초대장 받기"
              on={async () => {
                if (
                  (await run({ op: "claim", id: s.id })) &&
                  filter === "available"
                )
                  set("all");
              }}
            />
          ) : (
            !received.length && (
              <Text style={st.sub}>새 초대장을 기다리고 있어요.</Text>
            )
          )}
        </View>
      ))}
    </Page>
  );
}
