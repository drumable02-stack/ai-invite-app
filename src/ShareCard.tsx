import { TicketStub, Perforation } from "./TicketStub";
import React from "react";
import { Image, Platform, Pressable, Share, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import Ionicons from "@expo/vector-icons/Ionicons";
import { requireOptionalNativeModule } from "expo-modules-core";
import { useLocale } from "./Locale";
import { Btn, c, st } from "./ui";
import { logos } from "./logos";
import { services, serviceName } from "./data/services";
import { type Ticket, available, dayKey } from "./model";
import { useStore } from "./store";
import { inviteLink } from "./links";

const chooser =
  Platform.OS === "android"
    ? requireOptionalNativeModule<{ send: (text: string) => Promise<boolean> }>(
        "InviteShare",
      )
    : null;
async function send(message: string) {
  if (Platform.OS === "web") {
    if (!navigator.share) throw Error();
    await navigator.share({ text: message });
    return true;
  }
  if (chooser) return chooser.send(message);
  const result = await Share.share({ message });
  return Platform.OS === "ios" && result.action === Share.sharedAction;
}
export function remaining(until: number) {
  const mins = Math.max(0, Math.ceil((until - Date.now()) / 60000));
  return Math.floor(mins / 60) + ":" + String(mins % 60).padStart(2, "0");
}
export function ShareCard({ ticket }: { ticket: Ticket }) {
  const { language, t } = useLocale();
  const { run, setMessage } = useStore();
  const service = services.find((x) => x.id === ticket.service)!;
  const name = serviceName(service, language);
  const url = inviteLink(service.id, ticket.id);
  const title = t("shareTitle", { name });
  const today = dayKey();
  const bonus = ticket.bonusDay === today;
  const boosted = ticket.boostDay === today;
  const until = Math.min(
    ticket.priorityUntil ?? 0,
    ticket.expiresAt ?? Infinity,
  );
  async function share() {
    try {
      if ((await send(title + "\n" + url)) && !bonus)
        await run({ op: "share_bonus", id: ticket.id });
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setMessage(t("shareFail"));
    }
  }
  return (
    <TicketStub style={{ padding: 15, gap: 13 }}>
      <View
        style={{
          backgroundColor: "#FFF4EB",
          borderRadius: 18,
          padding: 18,
          gap: 11,
          alignItems: "center",
        }}
      >
        <Image
          source={logos[service.id]}
          style={{ width: 54, height: 54, borderRadius: 16 }}
        />
        <Text
          style={{
            textAlign: "center",
            fontSize: 19,
            fontWeight: "800",
            color: "#1F1C18",
          }}
        >
          {title}
        </Text>
        <Text
          style={{ color: "#6E655B", fontSize: 12, textAlign: "center" }}
          numberOfLines={1}
        >
          {url}
        </Text>
      </View>
      {!!ticket.expiresAt && (
        <Text style={st.badge}>
          {t("expires", { time: remaining(ticket.expiresAt!) })}
        </Text>
      )}
      <Perforation />
      <Btn active title={t("send")} on={share} />
      <Text style={[st.sub, { textAlign: "center" }]}>
        {t(bonus ? "bonusDone" : "bonusHint")}
      </Text>
      <Text style={{ fontSize: 15, fontWeight: "700", color: c.ink }}>
        {t("channel")}
      </Text>
      <View style={{ flexDirection: "row", gap: 7, flexWrap: "wrap" }}>
        {(
          [
            ["KakaoTalk", "kakaoMsg"],
            ["Threads", "threadsMsg"],
            ["X", "xMsg"],
            ["Reddit", "redditMsg"],
          ] as const
        ).map(([label, key]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            onPress={async () => {
              const ok = await Clipboard.setStringAsync(
                t(key, { name }) + "\n" + url,
              ).catch(() => false);
              setMessage(t(ok ? "copied" : "copyFail"));
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: 11,
              backgroundColor: c.bg,
              borderRadius: 12,
              width: "48%",
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: c.ink }}>
              {label}
            </Text>
            <Ionicons name="copy-outline" color={c.muted} size={15} />
          </Pressable>
        ))}
      </View>
      {until > Date.now() && (
        <Text style={st.badge}>
          {t("priority", { time: remaining(until) })}
        </Text>
      )}
      <Btn
        active={!boosted}
        disabled={boosted || !available(ticket)}
        title={t(boosted ? "dailyLimit" : "boost")}
        on={() => run({ op: "boost", id: ticket.id })}
      />
    </TicketStub>
  );
}
