import React, { useState } from "react";
import { View, Text, TextInput } from "react-native";
import { Page, Heading, Btn, c, st, Receipt } from "../src/ui";
import { preset } from "../src/config/appPreset";
import { services } from "../src/data/services";
import { available } from "../src/model";
import { useStore } from "../src/store";
import { showAd } from "../src/ads";
export default function Find() {
  const { rows, run, free } = useStore();
  const [q, search] = useState(""),
    [filter, set] = useState(0),
    [open, select] = useState("");
  const list = services
    .map((s) => {
      const all = rows.filter((t) => t.service === s.id && !t.mine);
      const left = all.reduce(
        (n, t) => n + (available(t) && !t.received ? t.left : 0),
        0,
      );
      return {
        s,
        left,
        total: all.reduce((n, t) => n + t.total, 0),
        received: all.filter((t) => t.received),
      };
    })
    .filter(
      ({ s, left }) =>
        (s.name + s.en).toLowerCase().includes(q.trim().toLowerCase()) &&
        [true, s.status === "HOT", s.status === "NEW", left > 0][filter],
    );
  return (
    <Page title={preset.name}>
      <TextInput
        style={st.input}
        placeholder="서비스 이름 검색"
        placeholderTextColor={c.muted}
        value={q}
        onChangeText={search}
      />
      <View style={st.row}>
        {preset.categories.map((title, i) => (
          <Btn
            key={title}
            title={title}
            active={filter === i}
            on={() => set(i)}
          />
        ))}
      </View>
      <Text style={st.sub}>
        {list.length
          ? list.length + "개 서비스 · 내 기기에서 받을 수 있는 수량"
          : "검색 결과가 없어요."}
      </Text>
      {list.map(({ s, left, total, received }) => (
        <View key={s.id} style={st.card}>
          <Heading {...{ s, left, total }} />
          {open === s.id ? (
            <>
              {received.map((t) => (
                <Receipt key={t.id} {...{ s, t }} />
              ))}
              {!!left && (
                <Btn
                  active
                  title={free ? "초대장 받기" : "광고 보고 초대장 받기"}
                  on={() =>
                    run(
                      { op: "claim", id: s.id },
                      free ? undefined : () => showAd(),
                    )
                  }
                />
              )}
              <Btn title="접기" on={() => select("")} />
            </>
          ) : (
            <Btn
              active={!!left}
              disabled={!left && !received.length}
              title={
                received.length
                  ? "받은 초대장 보기"
                  : left
                    ? "초대장 선택"
                    : "입고 대기"
              }
              on={() => select(s.id)}
            />
          )}
        </View>
      ))}
    </Page>
  );
}
