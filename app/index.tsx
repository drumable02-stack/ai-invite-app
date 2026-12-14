import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Page, Heading, c, st, Receipt } from "../src/ui";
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
    <Page guide="원하는 AI를 고르고 광고를 보면 바로 받아요">
      <View
        style={[
          st.row,
          {
            backgroundColor: c.card,
            flexWrap: "nowrap",
            paddingHorizontal: 12,
            borderRadius: 13,
            borderWidth: 1,
            borderColor: c.line,
          },
        ]}
      >
        <Ionicons name="search" size={21} color={c.muted} />
        <TextInput
          style={[
            st.input,
            {
              backgroundColor: c.card,
              flex: 1,
              minWidth: 0,
              padding: 0,
              height: 42,
              fontSize: 15,
            },
          ]}
          placeholder="어떤 AI를 찾으세요?"
          placeholderTextColor={c.muted}
          value={q}
          onChangeText={search}
        />
        {!!q && (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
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
              borderWidth: 1,
              borderColor: key === filter ? c.ink : c.line,
              paddingHorizontal: 12,
              paddingVertical: 7,
              backgroundColor: key === filter ? c.ink : c.card,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "500",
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
        <View
          key={s.id}
          style={{
            backgroundColor: c.card,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderWidth: 1,
            borderColor: c.line,
            borderRadius: 16,
            gap: 8,
          }}
        >
          <Heading
            {...{ s, left, total }}
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={s.name + " " + (left ? "받기" : "대기")}
                accessibilityHint="광고를 보고 초대장을 받아요"
                disabled={!left}
                hitSlop={5}
                onPress={async () => {
                  const next = await run({ op: "claim", id: s.id });
                  if (
                    filter === "available" &&
                    next &&
                    !next.some(
                      (t) =>
                        t.service === s.id &&
                        !t.mine &&
                        !t.received &&
                        available(t),
                    )
                  )
                    set("all");
                }}
                style={({ pressed }) => ({
                  paddingHorizontal: 17,
                  paddingVertical: 9,
                  borderRadius: 22,
                  backgroundColor: left ? c.blue : c.bg,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Text
                  style={{
                    color: left ? c.card : c.muted,
                    fontSize: 14,
                    fontWeight: "600",
                  }}
                >
                  {left ? "받기" : "대기"}
                </Text>
              </Pressable>
            }
          />
          {received.map((t) => (
            <Receipt key={t.id} {...{ s, t }} />
          ))}
        </View>
      ))}
    </Page>
  );
}
