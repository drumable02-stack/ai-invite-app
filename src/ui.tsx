import { useIsFocused } from "@react-navigation/native";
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
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Clipboard from "expo-clipboard";
import { useStore } from "./store";
import { preset } from "./config/appPreset";
import { Service } from "./data/services";
import { Ticket, valid } from "./model";
import { Banner, mock, demo } from "./ads";
import { SymbolIcon, describe } from "./Symbol";
export const c = preset.colors;
export const st = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  card: {
    padding: 20,
    gap: 16,
    borderRadius: 20,
    backgroundColor: c.card,
    boxShadow: "0 3px 12px rgba(25,31,40,0.045)",
  },
  input: {
    backgroundColor: c.bg,
    padding: 15,
    borderRadius: 14,
    color: c.ink,
    fontSize: 16,
  },
  title: { color: c.ink, fontWeight: "700", fontSize: 18 },
  sub: { color: c.muted, fontSize: 13, lineHeight: 19 },
  text: { color: c.ink, fontSize: 15, lineHeight: 22 },
  badge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1763C3",
    backgroundColor: c.tint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
});
export function Btn({
  title,
  on,
  active = false,
  disabled = false,
  danger = false,
}: {
  title: string;
  on: () => void;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => ({
        paddingHorizontal: 13,
        paddingVertical: 13,
        borderRadius: 14,
        backgroundColor: danger ? c.red : active ? c.blue : c.bg,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          textAlign: "center",
          fontSize: 15,
          fontWeight: "700",
          color: disabled ? c.muted : active || danger ? c.card : c.ink,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Page({
  guide,
  children,
}: {
  guide: string;
  children: React.ReactNode;
}) {
  const { message, setMessage, busy } = useStore();
  const focused = useIsFocused();
  return (
    <SafeAreaView edges={["top"]} style={{ backgroundColor: c.bg, flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          alignSelf: "center",
          width: "100%",
          maxWidth: 560,
          padding: 18,
          gap: 14,
        }}
      >
        <View style={st.row}>
          <Ionicons name="mail" size={30} color={c.blue} />
          <Text
            style={[st.title, { fontSize: 25, fontWeight: "800", flex: 1 }]}
          >
            {preset.name}
          </Text>
          {(demo || mock) && <Text style={st.badge}>테스트 모드</Text>}
        </View>
        <View style={[st.card, st.row, { padding: 15, gap: 8 }]}>
          <Ionicons name="sparkles" size={18} color={c.blue} />
          <Text
            style={{
              color: c.ink,
              fontSize: 14,
              fontWeight: "600",
              flex: 1,
              lineHeight: 21,
            }}
          >
            {guide}
          </Text>
        </View>
        {children}
      </ScrollView>
      {focused && !!message && (
        <Pressable
          accessibilityLiveRegion="polite"
          onPress={() => setMessage("")}
          style={{
            position: "absolute",
            bottom: 64,
            alignSelf: "center",
            backgroundColor: c.ink,
            padding: 15,
            borderRadius: 16,
            maxWidth: "94%",
            zIndex: 5,
          }}
        >
          <Text style={{ color: c.card, fontSize: 14 }}>{message}</Text>
        </Pressable>
      )}
      <View style={{ alignItems: "center", backgroundColor: c.card }}>
        {focused && <Banner />}
      </View>
      <Modal transparent visible={focused && busy}>
        <View
          style={{
            flex: 1,
            backgroundColor: "#191F2866",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View style={st.card}>
            <ActivityIndicator color={c.blue} />
            <Text style={st.text}>
              {mock ? "잠시 광고를 보고 있어요" : "광고를 준비하고 있어요"}
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
export function Brand({ s, detail = false }: { s: Service; detail?: boolean }) {
  return (
    <>
      <SymbolIcon s={s} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={st.title}>{s.name}</Text>
        <Text style={st.sub}>{s.en}</Text>
        {detail && <Text style={st.sub}>{describe(s)}</Text>}
      </View>
    </>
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
  const hot = s.status === "HOT";
  return (
    <>
      <View style={st.row}>
        <Brand s={s} />
        <Text
          style={[
            st.badge,
            !left
              ? { color: c.muted, backgroundColor: c.bg }
              : hot
                ? { color: "#C64030", backgroundColor: "#FFF0EC" }
                : { color: "#00804D", backgroundColor: "#E2FAF0" },
          ]}
        >
          {!left ? "대기 중" : hot ? "인기" : "신규"}
        </Text>
      </View>
      <View style={st.row}>
        <View
          style={{ flex: 1, height: 7, borderRadius: 7, backgroundColor: c.bg }}
        >
          <View
            style={{
              width: `${(100 * left) / (total || 1)}%`,
              backgroundColor: c.mint,
              height: 7,
              borderRadius: 7,
            }}
          />
        </View>
        <Text style={st.sub}>
          {total}장 중{" "}
          <Text style={{ fontWeight: "700", color: c.ink }}>{left}장 남음</Text>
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
    <View style={{ gap: 10 }}>
      <Text selectable style={[st.input, { fontWeight: "700" }]}>
        {t.value}
      </Text>
      {demo && !t.mine && (
        <Text style={st.sub}>연습용 코드예요. 실제 가입에는 쓸 수 없어요.</Text>
      )}
      <View style={st.row}>
        <Btn
          title="복사"
          active
          on={() =>
            Clipboard.setStringAsync(t.value)
              .then((ok) => setMessage(ok ? "복사했어요" : "복사하지 못했어요"))
              .catch(() => setMessage("복사하지 못했어요"))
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
          title={t.reported ? "신고 완료" : "신고"}
          disabled={t.reported}
          on={async () => {
            if (await run({ op: "report", id: t.id }))
              setMessage("신고를 접수했어요.");
          }}
        />
      </View>
    </View>
  );
}
