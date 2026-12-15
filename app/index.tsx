import { Examples } from "../src/Examples";
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Page, Btn, c, st, Receipt } from "../src/ui";
import { preset, Filter } from "../src/config/appPreset";
import { services, guides } from "../src/data/services";
import { ServiceGrid } from "../src/ServiceGrid";
import { available, matches } from "../src/model";
import { useStore } from "../src/store";

export default function Find() {
  const { rows, run } = useStore();
  const [selected, select] = useState(services[0]),
    [searching, toggle] = useState(false),
    [q, search] = useState(""),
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
        !searching ||
        ((s.name + s.en).toLowerCase().includes(q.trim().toLowerCase()) &&
          matches(filter, s.status, left)),
    );
  const current = list.find((x) => x.s === selected) ?? list[0];
  const info = current && guides[current.s.id];
  const name = current?.s.name ?? "";
  const particle =
    (name.charCodeAt(name.length - 1) - 0xac00) % 28 ? "은" : "는";
  return (
    <Page
      showDisclaimer
      headerAction={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searching ? "검색 닫기" : "서비스 검색"}
          hitSlop={9}
          onPress={() => {
            toggle(!searching);
            search("");
            set("all");
          }}
        >
          <Ionicons
            name={searching ? "close" : "search"}
            size={22}
            color={c.ink}
          />
        </Pressable>
      }
    >
      {searching && (
        <>
          <View
            style={[
              st.row,
              {
                flexWrap: "nowrap",
                backgroundColor: c.card,
                paddingHorizontal: 12,
                borderRadius: 13,
              },
            ]}
          >
            <TextInput
              autoFocus
              style={[
                st.input,
                {
                  backgroundColor: c.card,
                  flex: 1,
                  minWidth: 0,
                  padding: 0,
                  height: 42,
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
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  backgroundColor: key === filter ? c.ink : c.card,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: key === filter ? c.card : c.muted,
                  }}
                >
                  {preset.categories[key]}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      <ServiceGrid
        items={list.map((x) => x.s)}
        selected={current?.s}
        onSelect={select}
        active={(s) => list.some((x) => x.s === s && x.left > 0)}
      />
      {!current ? (
        <Text style={st.sub}>조건에 맞는 AI가 없어요.</Text>
      ) : (
        <>
          <View
            style={{
              backgroundColor: "#E9EDF2",
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <Text style={{ fontSize: 13, lineHeight: 20, color: "#424F60" }}>
              {info.summary}
              {"\n"}
              {current.s.domains
                ? "초대 링크를 열거나 코드를 복사하세요."
                : "초대 코드를 복사해 가입할 때 사용하세요."}
            </Text>
          </View>
          <View style={[st.card, { padding: 16, gap: 12 }]}>
            <View style={[st.row, { justifyContent: "space-between" }]}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: c.ink }}>
                {name} 초대장
              </Text>
              <Text style={st.sub}>
                {current.total ? current.total + "장 중 " : ""}
                <Text style={{ color: "#1669D4", fontWeight: "700" }}>
                  {current.left}장 남음
                </Text>
              </Text>
            </View>
            <View style={{ height: 6, borderRadius: 6, backgroundColor: c.bg }}>
              <View
                style={{
                  width: `${(100 * current.left) / (current.total || 1)}%`,
                  backgroundColor: c.mint,
                  height: 6,
                  borderRadius: 6,
                }}
              />
            </View>
            <Btn
              active={!!current.left}
              disabled={!current.left}
              title={
                current.left
                  ? "광고 보고 초대장 받기"
                  : "새 초대장을 기다리고 있어요"
              }
              on={async () => {
                if (await run({ op: "claim", id: current.s.id })) {
                  select(current.s);
                  if (filter === "available") set("all");
                }
              }}
            />
            {current.received
              .slice()
              .reverse()
              .map((t) => (
                <Receipt key={t.id} s={current.s} t={t} />
              ))}
          </View>
          <View style={[st.card, { padding: 16, gap: 10 }]}>
            <Text style={{ fontSize: 17, color: c.ink, fontWeight: "700" }}>
              {name}
              {particle} 이런 일을 대신해요
            </Text>
            <Examples key={current.s.id} service={current.s} />
            {Object.entries({
              "주요 기능": info.features,
              "지원 언어": info.languages,
              "가입 방식": info.join,
            }).map(([label, value]) => (
              <View
                key={label}
                style={[
                  st.row,
                  { borderTopColor: c.line, borderTopWidth: 1, paddingTop: 10 },
                ]}
              >
                <Text style={[st.sub, { width: 70 }]}>{label}</Text>
                <Text
                  style={{
                    flex: 1,
                    color: c.ink,
                    fontSize: 14,
                    lineHeight: 20,
                  }}
                >
                  {value}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Page>
  );
}
