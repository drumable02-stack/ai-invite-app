import { useLocale, LanguageButton } from "./Locale";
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
import { Ticket, reportReasons, type ReportReason } from "./model";
import { inviteUrl } from "./claim";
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
        maxWidth: "100%",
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
          fontSize: compact ? 12 : 15,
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
  const { t: tr, language } = useLocale();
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
            style={[
              st.title,
              {
                fontSize: language === "ko" ? 19 : 16,
                fontWeight: "700",
                flex: 1,
              },
            ]}
          >
            {tr("brand")}
          </Text>
          {(demo || mock) && <Text style={st.badge}>{tr("test")}</Text>}
          <LanguageButton />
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
            {tr("disclaimer")}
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
            <Text style={st.text}>{mock ? tr("watching") : tr("loading")}</Text>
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
  const { t: tr } = useLocale();
  const { setMessage } = useStore();
  return (
    <Btn
      compact={compact}
      title={tr("copy")}
      active={!compact}
      on={() =>
        Clipboard.setStringAsync(value)
          .then((ok) => setMessage(ok ? tr("copied") : tr("copyFail")))
          .catch(() => setMessage(tr("copyFail")))
      }
    />
  );
}
const reasonKeys = {
  exhausted: "reasonExhausted",
  invalid: "reasonInvalid",
  connection: "reasonConnection",
  phishing: "reasonPhishing",
} as const;
const resultKeys = {
  replaced: "reportReplaced",
  limit: "reportLimit",
  noStock: "reportEmpty",
} as const;

function ReportButton({ id, compact }: { id: string; compact: boolean }) {
  const { t: tr } = useLocale();
  const { run, setMessage } = useStore();
  const [visible, show] = React.useState(false);
  const [reason, choose] = React.useState<ReportReason>();
  const close = () => show(false);
  async function submit() {
    if (!reason) return;
    close();
    const next = await run({ op: "report", id, reason });
    if (!next) return;
    const outcome = next.find((row) => row.id === id)?.reportResult;
    setMessage(tr(outcome ? resultKeys[outcome] : "reportedOk"));
  }
  return (
    <>
      <Btn
        title={tr("report")}
        compact={compact}
        on={() => {
          choose(undefined);
          show(true);
        }}
      />
      {visible && (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <SafeAreaView
            style={{
              flex: 1,
              backgroundColor: "rgba(15,23,42,0.45)",
              justifyContent: "flex-end",
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: 520,
                maxHeight: "95%",
                alignSelf: "center",
                backgroundColor: c.card,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
              }}
            >
              <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
                <Text accessibilityRole="header" style={st.title}>
                  {tr("reportTitle")}
                </Text>
                <View accessibilityRole="radiogroup" style={{ gap: 6 }}>
                  {reportReasons.map((item) => {
                    const checked = reason === item;
                    return (
                      <Pressable
                        key={item}
                        accessibilityRole="radio"
                        accessibilityState={{ checked }}
                        onPress={() => choose(item)}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                          padding: 13,
                          borderRadius: 12,
                          backgroundColor: checked ? c.tint : c.bg,
                        }}
                      >
                        <Ionicons
                          name={
                            checked ? "radio-button-on" : "radio-button-off"
                          }
                          color={checked ? c.blue : c.muted}
                          size={20}
                        />
                        <Text style={[st.text, { flex: 1 }]}>
                          {tr(reasonKeys[item])}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={st.sub}>{tr("reportNotice")}</Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Btn title={tr("cancel")} on={close} />
                  <View style={{ flex: 1 }}>
                    <Btn
                      title={tr("reportReplace")}
                      active={!!reason}
                      disabled={!reason}
                      on={submit}
                    />
                  </View>
                </View>
              </ScrollView>
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </>
  );
}
export function Receipt({
  t,
  s,
  featured = false,
  compact = false,
}: {
  t: Ticket;
  s: Service;
  featured?: boolean;
  compact?: boolean;
}) {
  const { t: tr } = useLocale();
  const { setMessage } = useStore();
  const url = inviteUrl(t.value, s);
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
        <Text style={st.sub}>{tr("demoNote")}</Text>
      )}
      {featured ? (
        <View style={{ gap: 9 }}>
          <Btn
            active
            title={tr("launch")}
            on={() =>
              Linking.openURL(url).catch(() => setMessage(tr("openFail")))
            }
          />
          <Btn
            title={tr(t.value.startsWith("https:") ? "recopy" : "recode")}
            on={async () => {
              const ok = await Clipboard.setStringAsync(t.value).catch(
                () => false,
              );
              setMessage(tr(ok ? "copied" : "copyFail"));
            }}
          />
          <View style={{ alignItems: "center" }}>
            <ReportButton compact id={t.id} />
          </View>
        </View>
      ) : (
        <View style={st.row}>
          {!compact && <CopyButton value={t.value} />}
          {url && (
            <Btn
              compact={compact}
              title={tr("open")}
              on={() =>
                Linking.openURL(url).catch(() => setMessage(tr("openFail")))
              }
            />
          )}
          <ReportButton id={t.id} compact={compact} />
        </View>
      )}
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
