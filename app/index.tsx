import { useLocale } from "../src/Locale";
import { Examples } from "../src/Examples";
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Page, Btn, c, st, Receipt } from "../src/ui";
import { preset, Filter } from "../src/config/appPreset";
import { services, guideFor, serviceName } from "../src/data/services";
import { ServiceGrid } from "../src/ServiceGrid";
import { available, matches } from "../src/model";
import { useStore } from "../src/store";

export default function Find() {
  const { t: tr, language } = useLocale();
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
  const info = current && guideFor(current.s, language);
  const name = current ? serviceName(current.s, language) : "";
  return (
    <Page
      showDisclaimer
      headerAction={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searching ? tr("close") : tr("search")}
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
              placeholder={tr("placeholder")}
              placeholderTextColor={c.muted}
              value={q}
              onChangeText={search}
            />
            {!!q && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={tr("clear")}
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
                  {tr(key)}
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
        <Text style={st.sub}>{tr("empty")}</Text>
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
              {current.s.domains ? tr("linkHint") : tr("codeHint")}
            </Text>
          </View>
          <View style={[st.card, { padding: 16, gap: 12 }]}>
            <View style={[st.row, { justifyContent: "space-between" }]}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: c.ink }}>
                {tr("invite", { name })}
              </Text>
              <Text style={st.sub}>
                <Text style={{ color: "#1669D4", fontWeight: "700" }}>
                  {tr("left", { total: current.total, left: current.left })}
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
              title={current.left ? tr("claim") : tr("waiting")}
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
              {tr("about", { name })}
            </Text>
            <Examples key={current.s.id} service={current.s} />
            {Object.entries({
              [tr("features")]: info.features,
              [tr("languages")]: info.languages,
              [tr("join")]: info.join,
            }).map(([label, value]) => (
              <View
                key={label}
                style={[
                  st.row,
                  { borderTopColor: c.line, borderTopWidth: 1, paddingTop: 10 },
                ]}
              >
                <Text style={[st.sub, { width: "32%" }]}>{label}</Text>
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
