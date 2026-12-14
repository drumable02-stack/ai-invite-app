import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Modal,
  ActivityIndicator,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { demo, useStore } from "./store";
import { preset } from "./config/appPreset";
import { Service, services } from "./data/services";
import { Ticket, valid } from "./model";
import { Banner } from "./ads";
export const c = preset.colors;
export const st = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  card: { padding: 18, gap: 15, borderRadius: 22, backgroundColor: c.card },
  input: {
    backgroundColor: c.card,
    padding: 16,
    borderRadius: 16,
    color: c.ink,
    fontSize: 16,
    borderWidth: 1,
    borderColor: c.line,
  },
  title: { color: c.ink, fontWeight: "800", fontSize: 18 },
  sub: { color: c.muted, fontSize: 13 },
  text: { color: c.ink, fontSize: 15 },
});
export function Btn({
  title,
  on,
  active = false,
  disabled = false,
}: {
  title: string;
  on: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => ({
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: active ? c.mint : c.line,
        opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          textAlign: "center",
          fontWeight: "700",
          color: active ? c.bg : c.ink,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Page({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { message, setMessage, busy, free } = useStore();
  return (
    <SafeAreaView edges={["top"]} style={{ backgroundColor: c.bg, flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          alignSelf: "center",
          width: "100%",
          maxWidth: 590,
          padding: 20,
          gap: 16,
        }}
      >
        <View style={st.row}>
          <Text style={{ color: c.mint, fontWeight: "900", letterSpacing: 2 }}>
            {preset.english.toUpperCase()}
          </Text>
          {demo && <Text style={st.sub}>데모 · 실제 사용 불가</Text>}
        </View>
        <Text style={[st.title, { fontSize: 28 }]}>{title}</Text>
        {children}
      </ScrollView>
      {!!message && (
        <Pressable
          onPress={() => setMessage("")}
          style={{ backgroundColor: c.line, padding: 14 }}
        >
          <Text style={st.text}>{message}　×</Text>
        </Pressable>
      )}
      {!free && (
        <View style={{ alignItems: "center" }}>
          <Banner />
        </View>
      )}
      <Modal transparent visible={busy}>
        <View
          style={{
            flex: 1,
            backgroundColor: "#000B",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
          }}
        >
          <ActivityIndicator color={c.mint} />
          <Text style={st.text}>광고 및 요청 처리 중…</Text>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
export function Heading({
  s,
  left,
  total,
}: {
  s: Service;
  left: number;
  total: number;
}) {
  const accent = preset.accents[services.indexOf(s) % preset.accents.length];
  return (
    <>
      <View style={st.row}>
        <Text
          style={{
            backgroundColor: accent,
            color: c.bg,
            fontWeight: "900",
            fontSize: 23,
            width: 48,
            lineHeight: 48,
            textAlign: "center",
            borderRadius: 16,
          }}
        >
          {s.en[0].toUpperCase()}
        </Text>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={st.title}>{s.name}</Text>
          <Text style={st.sub}>{s.en}</Text>
        </View>
        <Text
          style={{
            color: !left ? c.muted : s.status === "HOT" ? c.hot : c.blue,
            backgroundColor: c.bg,
            padding: 8,
            borderRadius: 10,
            fontWeight: "800",
            fontSize: 12,
          }}
        >
          {left ? s.status : "대기"}
        </Text>
      </View>
      <View style={st.row}>
        <View
          style={{
            flex: 1,
            height: 6,
            borderRadius: 6,
            backgroundColor: c.line,
          }}
        >
          <View
            style={{
              width: ((100 * left) / (total || 1) + "%") as `${number}%`,
              backgroundColor: c.mint,
              height: 6,
              borderRadius: 6,
            }}
          />
        </View>
        <Text style={st.sub}>
          잔여 {left} / {total}
        </Text>
      </View>
    </>
  );
}
export function Receipt({ t, s }: { t: Ticket; s: Service }) {
  const { run, setMessage } = useStore();
  const url =
    t.value.startsWith("https:") && valid(t.value, s.domains)
      ? t.value
      : s.home;
  return (
    <>
      <Text selectable style={st.text}>
        {t.value}
      </Text>
      <View style={st.row}>
        <Btn
          title="복사"
          active
          on={() =>
            Clipboard.setStringAsync(t.value)
              .then((ok) => setMessage(ok ? "복사했어요" : "복사 실패"))
              .catch(() => setMessage("복사 실패"))
          }
        />
        {url && (
          <Btn
            title="바로가기"
            on={() =>
              Linking.openURL(url).catch(() =>
                setMessage("열 수 없는 주소예요."),
              )
            }
          />
        )}
        <Btn
          title="신고"
          on={async () => {
            if (await run({ op: "report", id: t.id }))
              setMessage("신고를 접수했어요.");
          }}
        />
      </View>
    </>
  );
}
