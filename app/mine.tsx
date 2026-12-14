import React, { useState } from "react";
import { Text, View } from "react-native";
import { Page, Btn, Heading, Receipt, Brand, st } from "../src/ui";
import { services } from "../src/data/services";
import { useStore } from "../src/store";
export default function Mine() {
  const { rows, run, setMessage } = useStore();
  const [confirm, set] = useState("");
  const mine = rows.filter((t) => t.mine),
    received = rows.filter((t) => t.received);
  return (
    <Page guide="등록한 초대장은 광고를 본 뒤 변경돼요">
      <Text style={st.title}>등록한 초대장 · {mine.length}</Text>
      {!mine.length && <Text style={st.sub}>아직 등록한 초대장이 없어요.</Text>}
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
                ? "신고로 정지됨"
                : t.paused
                  ? "일시정지 중"
                  : t.left
                    ? "공유 중"
                    : "공유 완료"}{" "}
              · {t.total - t.left}회 사용
            </Text>
            {confirm === id ? (
              <>
                <Text style={st.text}>
                  광고를 보면 초대장이 삭제돼요. 지울까요?
                </Text>
                <View style={st.row}>
                  <Btn title="취소" on={() => set("")} />
                  <Btn
                    title="정말 지우기"
                    danger
                    on={async () => {
                      if (await run({ op: "delete", id })) {
                        set("");
                        setMessage("초대장을 지웠어요.");
                      }
                    }}
                  />
                </View>
              </>
            ) : (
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
                  </>
                )}
                <Btn title="삭제" on={() => set(id)} />
              </View>
            )}
          </View>
        );
      })}
      <Text style={st.title}>받은 초대장 · {received.length}</Text>
      {!received.length && (
        <Text style={st.sub}>받은 초대장은 여기에서 다시 볼 수 있어요.</Text>
      )}
      {received.map((t) => {
        const s = services.find((x) => x.id === t.service)!;
        return (
          <View key={t.id} style={st.card}>
            <View style={st.row}>
              <Brand s={s} />
            </View>
            <Receipt s={s} t={t} />
          </View>
        );
      })}
    </Page>
  );
}
