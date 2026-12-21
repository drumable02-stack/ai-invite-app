import { TicketStub, Perforation } from "../src/TicketStub";
import React, { useEffect, useState } from "react";
import {
  BackHandler,
  ScrollView,
  Modal,
  useWindowDimensions,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocale } from "../src/Locale";
import { useStore } from "../src/store";
import { logos } from "../src/logos";
import {
  services,
  serviceName,
  guideFor,
  type Service,
} from "../src/data/services";
import { available, matches } from "../src/model";
import { openNewClaim } from "../src/claim";
import { type Filter } from "../src/config/appPreset";
import { ServiceGrid } from "../src/ServiceGrid";
import { Examples } from "../src/Examples";
import { Btn, Page, Receipt, c, st } from "../src/ui";
import { watch, watching } from "../src/alerts";

function Restock({ id }: { id: string }) {
  const { t } = useLocale(),
    { setMessage } = useStore();
  const [on, set] = useState(false);
  useEffect(() => {
    void watching(id)
      .then(set)
      .catch(() => set(false));
  }, [id]);
  return (
    <View style={[st.row, { justifyContent: "space-between" }]}>
      <Text style={[st.text, { flex: 1 }]}>{t("notify")}</Text>
      <Switch
        value={on}
        accessibilityLabel={t("notify")}
        onValueChange={async (v) => {
          try {
            await watch(id, v);
            set(v);
          } catch {
            setMessage(t("alertFail"));
          }
        }}
      />
    </View>
  );
}
function Guide({ s }: { s: Service }) {
  const { t, language, museJoin } = useLocale();
  const info = guideFor(s, language);
  return (
    <View style={styles.box}>
      <Text style={st.title}>{t("guideTitle")}</Text>
      {[
        t("step1", { name: serviceName(s, language) }),
        s.id === "muse" ? museJoin : info.join,
        t("step3"),
      ].map((step, i) => (
        <View key={i} style={styles.line}>
          <Text style={styles.number}>{i + 1}</Text>
          <Text style={[st.text, { flex: 1, lineHeight: 21 }]}>{step}</Text>
        </View>
      ))}
    </View>
  );
}
export default function Find() {
  const { language, t, museJoin } = useLocale(),
    { rows, run, setMessage } = useStore();
  const { ai, ref } = useLocalSearchParams<{ ai?: string; ref?: string }>();
  const [view, show] = useState<"home" | "compare" | "detail" | "received">(
    "home",
  );
  const [s, select] = useState(services[0]),
    [ticketId, choose] = useState(""),
    [preferred, prefer] = useState<string>();
  useFocusEffect(
    React.useCallback(() => {
      if (view === "home") return;
      const back = BackHandler.addEventListener("hardwareBackPress", () => {
        show(view === "received" ? "detail" : "home");
        return true;
      });
      return () => back.remove();
    }, [view]),
  );
  const [q, search] = useState(""),
    [filter, setFilter] = useState<Filter>("all");
  useEffect(() => {
    const found = services.find((x) => x.id === ai);
    if (found) {
      select(found);
      prefer(ref);
      show("detail");
      router.setParams({ ai: "", ref: "" });
    }
  }, [ai, ref]);
  const name = (item: Service) => serviceName(item, language);
  const guide = (item: Service) => guideFor(item, language);
  const list = services.map((item) => {
    const tickets = rows.filter((x) => x.service === item.id);
    return {
      item,
      recent: tickets[0]?.recent ?? 0,
      ready: tickets.some((x) => available(x) && !x.mine && !x.received),
    };
  });
  const current = list.find((x) => x.item === s)!;
  const preferredReady =
    preferred &&
    rows.some(
      (x) =>
        x.id === preferred &&
        x.service === s.id &&
        !x.mine &&
        !x.received &&
        available(x),
    );
  const top = [...list]
    .sort(
      (a, b) =>
        b.recent - a.recent ||
        Number(b.item.status === "HOT") - Number(a.item.status === "HOT"),
    )
    .slice(0, 3);
  const ticketWidth = Math.min(
    298,
    Math.floor(useWindowDimensions().width * 0.65),
  );
  const recommendations = [...list]
    .sort(
      (a, b) =>
        Number(b.ready) - Number(a.ready) ||
        b.recent - a.recent ||
        Number(b.item.status === "NEW") - Number(a.item.status === "NEW"),
    )
    .filter((x) => !top.includes(x))
    .slice(0, 5);
  const normal = filter === "all" && !q.trim();
  const rest = list.filter((x) =>
    normal
      ? !top.includes(x)
      : matches(filter, x.item.status, Number(x.ready)) &&
        ((x.item.name + " " + x.item.en)
          .toLowerCase()
          .includes(q.trim().toLowerCase()) ||
          rows.some(
            (r) =>
              r.service === x.item.id &&
              (r.received || r.mine) &&
              r.value.toLowerCase().includes(q.trim().toLowerCase()),
          )),
  );
  const received = rows.filter(
    (x) => x.service === s.id && x.received && !x.reported,
  );
  const ticket = received.find((x) => x.id === ticketId) ?? received.at(-1);
  function detail(item: Service) {
    select(item);
    prefer(undefined);
    show("detail");
  }
  async function claim(item: Service, requested?: string) {
    const next = await run({ op: "claim", id: item.id, ref: requested });
    if (!next) return;
    const incoming = next.find(
      (x) =>
        x.service === item.id &&
        x.received &&
        !rows.some((y) => y.id === x.id && y.received),
    );
    if (!incoming) return;
    choose(incoming.id);
    select(item);
    prefer(undefined);
    show("received");
    const message = await openNewClaim(
      item,
      rows,
      next,
      Clipboard.setStringAsync,
      (url) => Linking.openURL(url),
    );
    if (message) setMessage(t(message));
  }
  const recent = (n: number) =>
    n > 0 ? (
      <Text style={{ fontSize: 11, fontWeight: "700", color: "#1B7F5C" }}>
        {t("recentClaim", { n })}
      </Text>
    ) : null;
  const badge =
    s.id === "muse" ? (
      <Text style={styles.notice}>
        {museJoin}
        {"\n"}
        {t("expiry")}
      </Text>
    ) : s.id === "click" ? (
      <Text style={styles.notice}>{t("androidOnly")}</Text>
    ) : null;
  const identity = (
    <View style={styles.line}>
      <Image style={styles.logo} source={logos[s.id]} />
      <View style={{ flex: 1 }}>
        <Text style={st.title}>{name(s)}</Text>
        <Text style={st.sub}>{guide(s).features}</Text>
        {recent(current.recent)}
      </View>
    </View>
  );
  const back = (
    <Pressable
      accessibilityRole="button"
      onPress={() => show(view === "received" ? "detail" : "home")}
      style={[styles.line, { paddingVertical: 5 }]}
    >
      <Ionicons name="arrow-back" size={18} color={c.coral} />
      <Text style={styles.link}>
        {view === "received" ? name(s) : t("get")}
      </Text>
    </Pressable>
  );
  const compare = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("compare")}
      onPress={() => show("compare")}
      style={styles.linkRow}
    >
      <Ionicons name="ticket-outline" color={c.muted} size={18} />
      <Text style={{ fontSize: 13, color: c.muted }}>{t("compare")}</Text>
      <Ionicons name="chevron-forward" color={c.coral} size={16} />
    </Pressable>
  );
  if (view === "compare")
    return (
      <Modal animationType="slide" visible onRequestClose={() => show("home")}>
        <Page key={"compare" + s.id} showDisclaimer>
          {back}
          <Text style={st.title}>{t("compareTitle")}</Text>
          <TicketStub paper={c.tint}>
            {identity}
            <Perforation />
            <Btn active title={t("get")} on={() => detail(s)} />
          </TicketStub>
          <Guide s={s} />
          <View style={[styles.box, { gap: 0 }]}>
            {services.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => select(item)}
                accessibilityRole="button"
                style={[
                  styles.line,
                  {
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderColor: c.line,
                    backgroundColor: item === s ? c.tint : c.card,
                  },
                ]}
              >
                <Image source={logos[item.id]} style={styles.small} />
                <Text
                  style={{
                    width: "28%",
                    fontSize: 13,
                    fontWeight: "700",
                    color: c.ink,
                  }}
                >
                  {name(item)}
                </Text>
                <Text style={[st.sub, { flex: 1 }]}>
                  <Text style={{ fontWeight: "700", color: c.ink }}>
                    {guide(item).benefit}
                  </Text>
                  {"\n"}
                  {item.id === "muse" ? museJoin : guide(item).join}
                </Text>
                <Ionicons
                  name={item === s ? "checkmark-circle" : "chevron-up"}
                  color={item === s ? c.coral : c.muted}
                  size={16}
                />
              </Pressable>
            ))}
          </View>
        </Page>
      </Modal>
    );
  if (view === "received" && ticket)
    return (
      <Page key="received" showDisclaimer>
        {back}
        <TicketStub style={{ padding: 20, gap: 15 }}>
          <View style={{ alignItems: "center", gap: 8 }}>
            <Ionicons name="checkmark-circle" color={c.mint} size={40} />
            <Text style={{ fontSize: 22, fontWeight: "800", color: c.ink }}>
              {t("ready")}
            </Text>
          </View>
          {identity}
          {badge}
          <Perforation />
          <Receipt t={ticket} s={s} featured />
        </TicketStub>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.navigate({ pathname: "/add", params: { ai: s.id } })
          }
          style={[
            styles.line,
            { padding: 18, backgroundColor: "#FFE6D5", borderRadius: 18 },
          ]}
        >
          <Ionicons name="people" size={25} color={c.coral} />
          <Text style={[styles.link, { flex: 1 }]}>{t("loop")} →</Text>
        </Pressable>
      </Page>
    );
  if (view !== "home")
    return (
      <Page key={"detail" + s.id} showDisclaimer>
        {back}
        <TicketStub paper={c.tint}>
          {identity}
          <Perforation />
          {badge}
          <Text style={st.text}>{guide(s).summary}</Text>
          {preferred && !preferredReady && current.ready && (
            <Text style={styles.notice}>{t("alternate")}</Text>
          )}
          <Text
            style={[styles.link, { color: current.ready ? c.mint : c.muted }]}
          >
            {t(current.ready ? "availableNow" : "outOfInvites")}
          </Text>
          {current.ready ? (
            <Btn
              active
              title={t("claim")}
              on={() => claim(s, preferredReady ? preferred : undefined)}
            />
          ) : (
            <Restock key={s.id} id={s.id} />
          )}
          {received
            .slice()
            .reverse()
            .map((x) => (
              <Receipt t={x} s={s} key={x.id} />
            ))}
        </TicketStub>
        <Guide s={s} />
        {compare}
        <View style={styles.box}>
          <Text style={st.title}>{t("about", { name: name(s) })}</Text>
          <Examples service={s} />
          <Text style={st.sub}>
            {t("languages")} · {guide(s).languages}
          </Text>
        </View>
      </Page>
    );
  return (
    <Page key="home" showDisclaimer>
      <View
        style={[
          styles.line,
          {
            borderRadius: 26,
            backgroundColor: c.card,
            paddingHorizontal: 14,
            height: 46,
            borderColor: c.line,
            borderWidth: 1,
          },
        ]}
      >
        <Ionicons name="search" size={20} color={c.muted} />
        <TextInput
          style={{ flex: 1, minWidth: 0, fontSize: 15, color: c.ink }}
          placeholderTextColor={c.muted}
          value={q}
          onChangeText={search}
          accessibilityLabel={t("search")}
          placeholder={t("placeholder")}
        />
        {!!q && (
          <Pressable accessibilityLabel={t("clear")} onPress={() => search("")}>
            <Ionicons name="close-circle" color={c.muted} size={19} />
          </Pressable>
        )}
      </View>
      <View style={[st.row, { gap: 6 }]}>
        {(["all", "hot", "new", "available"] as const).map((k) => (
          <Pressable
            key={k}
            accessibilityRole="button"
            accessibilityState={{ selected: k === filter }}
            onPress={() => setFilter(k)}
            style={{
              backgroundColor: filter === k ? c.ink : c.card,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: filter === k ? c.ink : c.line,
              paddingHorizontal: 13,
              paddingVertical: 8,
            }}
          >
            <Text
              style={{
                fontWeight: "700",
                fontSize: 13,
                color: filter === k ? c.card : c.muted,
              }}
            >
              {k === "hot" || k === "new" ? k.toUpperCase() : t(k)}
            </Text>
          </Pressable>
        ))}
      </View>
      <View
        style={[
          styles.line,
          { justifyContent: "space-between", flexWrap: "wrap", marginTop: 4 },
        ]}
      >
        <Text style={st.title}>{normal ? t("top") + " 🔥" : t("moreAI")}</Text>
        {compare}
      </View>
      {normal && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={ticketWidth + 12}
          decelerationRate="fast"
          contentContainerStyle={{ gap: 12, paddingRight: 18 }}
          style={{ marginRight: -18 }}
        >
          {top.map(({ item, ready, recent: n }, i) => (
            <TicketStub
              key={item.id}
              tearFromBottom={55}
              paper={i === 1 ? c.softMint : c.tint}
              style={{ width: ticketWidth, gap: 8, padding: 14 }}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => detail(item)}
                style={{ gap: 6 }}
              >
                <View style={styles.line}>
                  <Image style={styles.logo} source={logos[item.id]} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <View style={[st.row, { gap: 4 }]}>
                      <Text style={styles.hot}>HOT</Text>
                      {n > 0 && (
                        <Text style={[styles.hot, { backgroundColor: c.mint }]}>
                          {t("confirmed")}
                        </Text>
                      )}
                    </View>
                    {n > 0 ? (
                      <Text style={styles.amber}>
                        {t("recentClaim", { n })}
                      </Text>
                    ) : (
                      <Text style={styles.serial}>NO. 0{i + 1}　/　TOP 3</Text>
                    )}
                  </View>
                </View>
                <View>
                  <Text style={st.title}>{name(item)}</Text>
                  <Text style={[st.sub, { marginTop: 2 }]}>
                    {guide(item).benefit}
                  </Text>
                </View>
              </Pressable>
              <Perforation />
              <View
                style={[
                  styles.line,
                  { justifyContent: "space-between", marginTop: "auto" },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    flex: 1,
                    color: ready ? c.mint : c.muted,
                  }}
                >
                  {ready ? "●  " : ""}
                  {t(ready ? "available" : "closed")}
                </Text>
                <View style={{ maxWidth: "65%" }}>
                  <Btn
                    active={ready}
                    compact
                    title={t(ready ? "get" : "notify")}
                    on={() => (ready ? claim(item) : detail(item))}
                  />
                </View>
              </View>
            </TicketStub>
          ))}
        </ScrollView>
      )}
      {normal && (
        <Text style={[st.title, { marginTop: 8 }]}>{t("moreAI")}</Text>
      )}
      {!rest.length && <Text style={st.sub}>{t("empty")}</Text>}
      <ServiceGrid
        items={rest.map((x) => x.item)}
        active={(item) => list.some((x) => x.item === item && x.ready)}
        onSelect={detail}
      />
      {normal && (
        <>
          <Text style={[st.title, { marginTop: 9 }]}>{t("recommended")}</Text>
          {recommendations.map(({ item, ready, recent: n }) => (
            <TicketStub
              key={item.id}
              style={[
                styles.line,
                {
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderRadius: 16,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => detail(item)}
                style={[styles.line, { flex: 1 }]}
              >
                <Image source={logos[item.id]} style={styles.logo} />
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={[st.row, { gap: 5 }]}>
                    <Text
                      style={{ fontSize: 15, color: c.ink, fontWeight: "800" }}
                    >
                      {name(item)}
                    </Text>
                    {n > 0 ? (
                      <Text
                        style={[
                          styles.hot,
                          { backgroundColor: c.softMint, color: c.mint },
                        ]}
                      >
                        {t("confirmed")}
                      </Text>
                    ) : (
                      <Text style={styles.hot}>{item.status}</Text>
                    )}
                  </View>
                  <Text style={st.sub}>{guide(item).benefit}</Text>
                  {recent(n)}
                </View>
              </Pressable>
              <Perforation vertical />
              <View style={{ maxWidth: "29%" }}>
                <Btn
                  active={ready}
                  compact
                  title={t(ready ? "take" : "closed")}
                  on={() => (ready ? claim(item) : detail(item))}
                />
              </View>
            </TicketStub>
          ))}
        </>
      )}
    </Page>
  );
}
const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 9 },
  hot: {
    backgroundColor: c.coral,
    alignSelf: "flex-start",
    color: c.card,
    fontSize: 10,
    fontWeight: "800",
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  amber: {
    backgroundColor: c.amber,
    alignSelf: "flex-start",
    color: c.ink,
    fontSize: 11,
    fontWeight: "600",
    borderRadius: 16,
    paddingVertical: 3,
    paddingHorizontal: 7,
  },
  serial: { color: c.muted, fontSize: 10, fontWeight: "600", letterSpacing: 1 },
  box: { ...st.card, padding: 16, gap: 12 },
  link: { fontWeight: "700", color: "#AF4026", fontSize: 14 },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderColor: c.line,
    borderWidth: 1,
  },
  small: { width: 28, height: 28, borderRadius: 8 },
  number: {
    width: 26,
    lineHeight: 26,
    textAlign: "center",
    borderRadius: 13,
    backgroundColor: c.tint,
    color: c.coral,
    fontWeight: "800",
  },
  notice: {
    fontSize: 13,
    color: "#9E4C00",
    backgroundColor: "#FFF5E2",
    padding: 10,
    borderRadius: 10,
    lineHeight: 19,
  },
});
