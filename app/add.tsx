import React, { useState } from "react";
import { Text, TextInput, View, Switch } from "react-native";
import { services } from "../src/data/services";
import { Page, Btn, c, st } from "../src/ui";
import { useStore } from "../src/store";
import { showAd } from "../src/ads";
import { valid } from "../src/model";
export default function Add() {
  const [s, select] = useState(services[0]),
    [input, set] = useState(""),
    [n, count] = useState("1"),
    [boost, toggle] = useState(false);
  const { rows, run, setMessage } = useStore();
  async function save() {
    const value = input.trim();
    if (!valid(value, s.domains) || !/^([1-9]|[1-4][0-9]|50)$/.test(n))
      return setMessage(
        "코드 또는 허용된 링크와 1~50 사이의 정수를 입력하세요.",
      );
    if (rows.some((t) => t.service === s.id && t.value === value))
      return setMessage("이미 등록된 초대장이에요.");
    if (
      await run(
        { op: "add", id: s.id, value, count: +n, boost },
        boost ? () => showAd(true) : undefined,
      )
    ) {
      set("");
      count("1");
      toggle(false);
      setMessage("내 초대장에 등록했어요.");
    }
  }
  return (
    <Page title="초대장 등록">
      <Text style={st.title}>서비스 선택</Text>
      <View style={st.row}>
        {services.map((item) => (
          <Btn
            key={item.id}
            title={item.name}
            active={s === item}
            on={() => select(item)}
          />
        ))}
      </View>
      <Text style={st.sub}>
        영문·숫자·_·- 조합 4~100자
        {s.domains
          ? " 또는 HTTPS 링크 (" + s.domains.join(", ") + ")"
          : " · 코드 전용"}
      </Text>
      <TextInput
        style={st.input}
        placeholder={s.name + " 초대장 입력"}
        placeholderTextColor={c.muted}
        value={input}
        onChangeText={set}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Text style={st.title}>공유 횟수 (1~50)</Text>
      <TextInput
        style={st.input}
        keyboardType="number-pad"
        value={n}
        onChangeText={count}
      />
      <View style={st.row}>
        <Switch value={boost} onValueChange={toggle} />
        <Text style={st.text}>보상 광고 보고 우선 배정</Text>
      </View>
      <Btn active title="초대장 등록하기" on={save} />
    </Page>
  );
}
