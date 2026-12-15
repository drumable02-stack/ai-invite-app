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
import { mock, demo } from "./ads";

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
  compact = false,
}: {
  title: string;
  on: () => void;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => ({
        paddingHorizontal: compact ? 8 : 13,
        paddingVertical: compact ? 8 : 13,
        borderRadius: compact ? 9 : 14,
        backgroundColor: danger ? c.red : active ? c.blue : c.bg,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          textAlign: "center",
          fontSize: compact ? 13 : 15,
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
  headerAction,
  showDisclaimer = false,
  children,
}: {
  guide?: string;
  headerAction?: React.ReactNode;
  showDisclaimer?: boolean;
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
          paddingHorizontal: 14,
          paddingVertical: 12,
          gap: 9,
        }}
      >
        <View style={st.row}>
          <Ionicons name="mail" size={24} color={c.blue} />
          <Text
            style={[st.title, { fontSize: 21, fontWeight: "700", flex: 1 }]}
          >
            {preset.name}
          </Text>
          {(demo || mock) && <Text style={st.badge}>테스트 모드</Text>}
          {headerAction}
        </View>
        {guide && (
          <View
            style={[
              st.row,
              {
                backgroundColor: c.tint,
                paddingHorizontal: 12,
                paddingVertical: 9,
                borderRadius: 12,
                gap: 7,
              },
            ]}
          >
            <Ionicons name="sparkles" size={16} color={c.blue} />
            <Text
              style={{
                color: c.ink,
                fontSize: 13,
                fontWeight: "500",
                flex: 1,
                lineHeight: 18,
              }}
            >
              {guide}
            </Text>
          </View>
        )}
        {children}
        {showDisclaimer && (
          <Text
            style={{
              fontSize: 11,
              lineHeight: 17,
              color: "#8B95A1",
              textAlign: "center",
              marginVertical: 20,
            }}
          >
            본 앱은 각 AI 서비스와 제휴·관련 없는 비공식 사용자 커뮤니티이며, 표시된 서비스명·로고의 권리는 각 권리자에게 있습니다.
          </Text>
        )}
      </ScrollView>
      {focused && !!message && (
        <Pressable
          accessibilityLiveRegion="polite"
          onPress={() => setMessage("")}
          style={{
            position: "absolute",
            bottom: 16,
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

export function CopyButton({
  value,
  compact = false,
}: {
  value: string;
  compact?: boolean;
}) {
  const { setMessage } = useStore();
  return (
    <Btn
      compact={compact}
      title="복사"
      active={!compact}
      on={() =>
        Clipboard.setStringAsync(value)
          .then((ok) => setMessage(ok ? "복사했어요" : "복사하지 못했어요"))
          .catch(() => setMessage("복사하지 못했어요"))
      }
    />
  );
}
export function Receipt({
  t,
  s,
  compact = false,
}: {
  t: Ticket;
  s: Service;
  compact?: boolean;
}) {
  const { run, setMessage } = useStore();
  const url =
    t.value.startsWith("https:") && valid(t.value, s.domains)
      ? t.value
      : s.home;
  return (
    <View style={{ gap: compact ? 5 : 10 }}>
      {compact ? (
        <CodeLine value={t.value} />
      ) : (
        <Text selectable style={[st.input, { fontWeight: "700" }]}>
          {t.value}
        </Text>
      )}
      {demo && !t.mine && !compact && (
        <Text style={st.sub}>연습용 코드예요. 실제 가입에는 쓸 수 없어요.</Text>
      )}
      <View style={st.row}>
        {!compact && <CopyButton value={t.value} />}
        {url && (
          <Btn
            compact={compact}
            title="바로가기"
            on={() =>
              Linking.openURL(url).catch(() =>
                setMessage("열 수 없는 주소예요."),
              )
            }
          />
        )}
        <Btn
          compact={compact}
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

export function CodeLine({ value }: { value: string }) {
  return (
    <View
      style={[
        st.row,
        {
          flexWrap: "nowrap",
          backgroundColor: c.bg,
          borderRadius: 9,
          paddingLeft: 10,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        selectable
        style={{ flex: 1, minWidth: 0, fontSize: 13, color: c.ink }}
      >
        {value}
      </Text>
      <CopyButton compact value={value} />
    </View>
  );
}
