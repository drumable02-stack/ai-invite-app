import React, { useState } from "react";
import { Text, View } from "react-native";
import { Page, Btn, Heading, Receipt, st } from "../src/ui";
import { services } from "../src/data/services";
import { useStore } from "../src/store";
import { mockBilling, purchase } from "../src/billing";
export default function Mine() {
  const { rows, run, free, removeAds } = useStore();
  const [confirm, set] = useState("");
  const mine = rows.filter((t) => t.mine);
  const prefix = mockBilling ? "[모의 결제] " : "";
  return (
    <Page title="내 초대장">
      {!free && <Btn title={prefix + "광고 제거 구매"} on={removeAds} />}
      <Text style={st.title}>등록한 초대장 · {mine.length}</Text>
      {mine.map((t) => {
        const id = t.id;
        return (
          <View key={id} style={st.card}>
            <Heading
              s={services.find((s) => s.id === t.service)!}
              left={t.left}
              total={t.total}
            />
            <Text selectable style={st.text}>
              {t.value}
            </Text>
            <Text style={st.sub}>
              {t.reports >= 3
                ? "신고 정지"
                : t.paused
                  ? "일시정지"
                  : t.boost
                    ? "우선 배정"
                    : "일반 배정"}{" "}
              · {t.total - t.left}회 사용
            </Text>
            <View style={st.row}>
              {t.reports < 3 && (
                <>
                  <Btn
                    title={t.paused ? "재개" : "일시정지"}
                    on={() => run({ op: "toggle", id })}
                  />
                  <Btn
                    title="+1회"
                    disabled={t.total >= 50}
                    on={() => run({ op: "more", id })}
                  />
                  {!t.boost && (
                    <Btn
                      title={prefix + "상단 고정 구매"}
                      on={() => run({ op: "pin", id }, () => purchase("pin"))}
                    />
                  )}
                </>
              )}
              <Btn
                title={confirm === id ? "삭제 확정" : "삭제"}
                on={() =>
                  confirm === id ? run({ op: "delete", id }) : set(id)
                }
              />
              {confirm === id && <Btn title="취소" on={() => set("")} />}
            </View>
          </View>
        );
      })}
      <Text style={st.title}>받은 초대장</Text>
      {rows
        .filter((t) => t.received)
        .map((t) => {
          const s = services.find((x) => x.id === t.service)!;
          return (
            <View key={t.id} style={st.card}>
              <Text style={st.title}>{s.name}</Text>
              <Receipt s={s} t={t} />
            </View>
          );
        })}
    </Page>
  );
}
