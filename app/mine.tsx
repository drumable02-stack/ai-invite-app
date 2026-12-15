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
import { services, Service } from "../src/data/services";
import { logos } from "../src/logos";
import { demo } from "../src/ads";
import { Ticket } from "../src/model";
import { useStore } from "../src/store";

function Identity({ s, children }: { s: Service; children?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Image source={logos[s.id]} style={styles.icon} />
      <Text numberOfLines={1} style={styles.name}>
        {s.name}
      </Text>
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={increase ? "수량 늘리기" : "수량 줄이기"}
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
  const { run, setMessage } = useStore();
  const [draft, set] = useState<number>(),
    [confirm, ask] = useState(false);
  const { id, total, left, paused } = t;
  const used = total - left;
  const min = Math.max(1, used);
  const count = Math.max(min, draft ?? total);
  const percent = Math.round((used * 100) / total);
  const blocked = t.reports >= 3;
  const [status, color, backgroundColor] = blocked
    ? ["신고 정지", c.red, "#FFF0F1"]
    : paused
      ? ["일시정지", "#8B5500", "#FFF4D9"]
      : left === 0
        ? ["배정 완료", "#185DB8", c.tint]
        : ["공유 중", "#007A50", "#DFF9ED"];
  const s = services.find((x) => x.id === t.service)!;
  return (
    <View style={styles.card}>
      <Identity s={s}>
        <Text style={[styles.badge, { color, backgroundColor }]}>{status}</Text>
      </Identity>
      <CodeLine value={t.value} />
      <View style={styles.row}>
        <Text style={styles.small}>
          배정 {used}/{total}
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
          {percent}%
        </Text>
      </View>
      {confirm ? (
        <View style={styles.row}>
          <Text style={[styles.small, { flex: 1 }]}>삭제할까요?</Text>
          <Btn compact title="취소" on={() => ask(false)} />
          <Btn
            compact
            danger
            title="정말 지우기"
            on={async () => {
              if (await run({ op: "delete", id }))
                setMessage("초대장을 지웠어요.");
            }}
          />
        </View>
      ) : (
        <View style={[styles.row, { gap: 4, justifyContent: "space-between" }]}>
          {blocked ? (
            <Text style={styles.small}>신고로 공유가 정지됐어요.</Text>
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
                title="수량 변경"
                active={count !== total}
                disabled={count === total}
                on={async () => {
                  if (await run({ op: "set_count", id, count })) set(undefined);
                }}
              />
              <Btn
                compact
                title={paused ? "재개" : "일시정지"}
                on={() => run({ op: "toggle", id })}
              />
            </>
          )}
          <Btn compact title="삭제" on={() => ask(true)} />
        </View>
      )}
    </View>
  );
}
export default function Mine() {
  const { rows } = useStore();
  const { width } = useWindowDimensions();
  const mine = rows.filter((t) => t.mine),
    received = rows.filter((t) => t.received);
  const total = mine.reduce((sum, t) => sum + t.total, 0);
  const used = total - mine.reduce((sum, t) => sum + t.left, 0);
  return (
    <Page>
      <View
        style={[styles.card, { paddingHorizontal: 7, paddingVertical: 13 }]}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            textAlign: "center",
            fontSize: width < 360 ? 10.5 : 12,
            color: "#465369",
          }}
        >
          등록한 초대장 <Text style={styles.metric}>{mine.length}개</Text> ·
          진행/배정{" "}
          <Text style={styles.metric}>
            {used}/{total}건
          </Text>{" "}
          · 받은 초대장 <Text style={styles.metric}>{received.length}개</Text>
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.section}>등록한 초대장</Text>
        <Text style={styles.small}>광고 시청 후 변경돼요</Text>
      </View>
      {!mine.length && <Text style={st.sub}>아직 등록한 초대장이 없어요.</Text>}
      {mine.map((t) => (
        <Registered key={t.id} t={t} />
      ))}
      <View style={styles.row}>
        <Text style={styles.section}>받은 초대장</Text>
        {demo && !!received.length && (
          <Text style={styles.small}>연습용 코드예요</Text>
        )}
      </View>
      {!received.length && (
        <Text style={st.sub}>받은 초대장은 여기에서 다시 볼 수 있어요.</Text>
      )}
      {received.map((t) => {
        const s = services.find((x) => x.id === t.service)!;
        return (
          <View key={t.id} style={styles.card}>
            <Identity s={s} />
            <Receipt compact s={s} t={t} />
          </View>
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
  metric: { color: "#185DB8", fontWeight: "700" },
  track: { flex: 1, backgroundColor: c.bg, borderRadius: 4, height: 5 },
  stepper: {
    backgroundColor: c.bg,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
  },
});
