import { TicketStub, Perforation } from "../src/TicketStub";
import { ShareCard, remaining } from "../src/ShareCard";
import { useLocale } from "../src/Locale";
import React, { useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Page, Btn, CodeLine, Receipt, c, st } from "../src/ui";
import { services, Service, serviceName } from "../src/data/services";
import { logos } from "../src/logos";
import { demo } from "../src/ads";
import { Ticket, dayKey } from "../src/model";
import { useStore } from "../src/store";

function Identity({ s, children }: { s: Service; children?: React.ReactNode }) {
  const { language } = useLocale();
  return (
    <View style={styles.row}>
      <Image source={logos[s.id]} style={styles.icon} />
      <Text style={styles.name}>{serviceName(s, language)}</Text>
      {children}
    </View>
  );
}
function Step({
  increase,
  disabled,
  onPress,
}: {
  increase: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const { t: tr } = useLocale();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={increase ? tr("inc") : tr("dec")}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4 }}
      style={({ pressed }) => ({
        width: 30,
        height: 34,
        justifyContent: "center",
        opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ textAlign: "center", fontSize: 19, color: c.ink }}>
        {increase ? "+" : "−"}
      </Text>
    </Pressable>
  );
}
function Registered({ t }: { t: Ticket }) {
  const { t: tr, language } = useLocale();
  const { run, setMessage } = useStore();
  const [sharing, expand] = useState(false);
  const [draft, set] = useState<number>(),
    [confirm, ask] = useState(false);
  const { id, total, left, paused } = t;
  const used = total - left;
  const min = Math.max(1, used);
  const count = Math.max(min, draft ?? total);
  const percent = Math.round((used * 100) / total);
  const blocked = t.reports >= 3;
  const [status, color, backgroundColor] = blocked
    ? [tr("blocked"), c.red, "#FFF0F1"]
    : paused
      ? [tr("paused"), "#8B5500", "#FFF4D9"]
      : left === 0
        ? [tr("done"), "#AF4026", c.tint]
        : [tr("sharing"), "#1B7F5C", "#EFF9F5"];
  const s = services.find((x) => x.id === t.service)!;
  return (
    <TicketStub style={{ gap: 8 }}>
      <Identity s={s}>
        <Text style={[styles.badge, { color, backgroundColor }]}>{status}</Text>
      </Identity>
      {t.expiresAt && (
        <Text
          style={[
            st.badge,
            { backgroundColor: c.amber, color: c.ink, alignSelf: "flex-start" },
          ]}
        >
          {tr("expires", { time: remaining(t.expiresAt) })}
        </Text>
      )}
      {t.priorityUntil && t.priorityUntil > Date.now() ? (
        <Text style={st.badge}>
          {tr("priority", {
            time: remaining(Math.min(t.priorityUntil, t.expiresAt ?? Infinity)),
          })}
        </Text>
      ) : null}
      <CodeLine value={t.value} />
      <Text style={styles.small}>{tr("left", { total, left })}</Text>
      <View style={styles.row}>
        <Text style={styles.small}>
          {tr("used")} {used}/{total}
        </Text>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: total, now: used }}
          style={styles.track}
        >
          <View
            style={{
              height: 5,
              borderRadius: 4,
              width: `${percent}%`,
              backgroundColor: c.mint,
            }}
          />
        </View>
        <Text style={[styles.small, { fontWeight: "700", color: c.ink }]}>
          {new Intl.NumberFormat(language, { style: "percent" }).format(
            percent / 100,
          )}
        </Text>
      </View>
      <Perforation />
      {confirm ? (
        <View style={styles.row}>
          <Text style={[styles.small, { flex: 1 }]}>{tr("ask")}</Text>
          <Btn compact title={tr("cancel")} on={() => ask(false)} />
          <Btn
            compact
            danger
            title={tr("confirm")}
            on={async () => {
              if (await run({ op: "delete", id })) setMessage(tr("deleted"));
            }}
          />
        </View>
      ) : (
        <View
          style={[
            styles.row,
            { gap: 4, flexWrap: "wrap", justifyContent: "space-between" },
          ]}
        >
          {blocked ? (
            <Text style={styles.small}>{tr("stopped")}</Text>
          ) : (
            <>
              <View style={styles.stepper}>
                <Step
                  increase={false}
                  disabled={count <= min}
                  onPress={() => set(count - 1)}
                />
                <Text
                  style={{
                    width: 22,
                    textAlign: "center",
                    fontSize: 14,
                    fontWeight: "700",
                    color: c.ink,
                  }}
                >
                  {count}
                </Text>
                <Step
                  increase
                  disabled={count >= 50}
                  onPress={() => set(count + 1)}
                />
              </View>
              <Btn
                compact
                title={tr("change")}
                active={count !== total}
                disabled={count === total}
                on={async () => {
                  if (await run({ op: "set_count", id, count })) set(undefined);
                }}
              />
              <Btn
                compact
                title={paused ? tr("resume") : tr("pause")}
                on={() => run({ op: "toggle", id })}
              />
            </>
          )}
          <Btn compact title={tr("delete")} on={() => ask(true)} />
        </View>
      )}
      {!blocked && !paused && left > 0 && (
        <>
          <Btn
            compact
            title={tr(sharing ? "close" : "send")}
            on={() => expand(!sharing)}
          />
          {sharing ? (
            <ShareCard ticket={t} />
          ) : (
            <Btn
              compact
              active={t.boostDay !== dayKey()}
              disabled={t.boostDay === dayKey()}
              title={tr(t.boostDay === dayKey() ? "dailyLimit" : "boost")}
              on={() => run({ op: "boost", id })}
            />
          )}
        </>
      )}
    </TicketStub>
  );
}
export default function Mine() {
  const { t: tr } = useLocale();
  const { rows } = useStore();
  const { width } = useWindowDimensions();
  const mine = rows.filter((t) => t.mine),
    received = rows.filter((t) => t.received && !t.reported);
  const total = mine.reduce((sum, t) => sum + t.total, 0);
  const used = total - mine.reduce((sum, t) => sum + t.left, 0);
  return (
    <Page>
      <View
        style={[styles.card, { paddingHorizontal: 7, paddingVertical: 13 }]}
      >
        <Text
          style={{
            textAlign: "center",
            fontSize: width < 360 ? 10.5 : 12,
            color: "#6E655B",
          }}
        >
          {tr("statistics", {
            n: mine.length,
            u: used,
            t: total,
            m: received.length,
          })}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.section}>{tr("shared")}</Text>
        <Text style={[styles.small, { maxWidth: "46%" }]}>
          {tr("manageAd")}
        </Text>
      </View>
      {!mine.length && <Text style={st.sub}>{tr("noShared")}</Text>}
      {mine.map((t) => (
        <Registered key={t.id} t={t} />
      ))}
      <View style={styles.row}>
        <Text style={styles.section}>{tr("received")}</Text>
        {demo && !!received.length && (
          <Text style={styles.small}>{tr("demoCode")}</Text>
        )}
      </View>
      {!received.length && <Text style={st.sub}>{tr("noReceived")}</Text>}
      {received.map((t) => {
        const s = services.find((x) => x.id === t.service)!;
        return (
          <TicketStub key={t.id} paper={c.softMint}>
            <Identity s={s} />
            <Perforation />
            <Receipt compact s={s} t={t} />
          </TicketStub>
        );
      })}
    </Page>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: c.card,
    borderRadius: 16,
    gap: 7,
    padding: 11,
    borderWidth: 1,
    borderColor: c.line,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: c.line,
  },
  name: { fontSize: 15, fontWeight: "700", color: c.ink, flex: 1 },
  section: {
    fontSize: 16,
    fontWeight: "700",
    color: c.ink,
    flex: 1,
    marginVertical: 3,
  },
  badge: {
    fontWeight: "600",
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  small: { fontSize: 12, color: c.muted, fontVariant: ["tabular-nums"] },
  track: { flex: 1, backgroundColor: c.bg, borderRadius: 4, height: 5 },
  stepper: {
    backgroundColor: c.bg,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
  },
});
