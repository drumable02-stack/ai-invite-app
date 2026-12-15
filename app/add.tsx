import React, { useState } from "react";
import { Text, TextInput, View, Keyboard } from "react-native";
import { ServiceGrid } from "../src/ServiceGrid";
import { services, Service } from "../src/data/services";
import { Page, Btn, c, st } from "../src/ui";
import { useStore } from "../src/store";
import { valid } from "../src/model";
export default function Add() {
  const [s, select] = useState<Service>(services[0]),
    [input, set] = useState(""),
    [n, count] = useState("1");
  const { rows, run, setMessage } = useStore();

  async function save() {
    Keyboard.dismiss();
    const value = input.trim();

    if (!valid(value, s.domains))
      return setMessage("초대 코드나 링크를 다시 확인해 주세요.");
    if (!/^([1-9]|[1-4][0-9]|50)$/.test(n))
      return setMessage("공유 횟수는 1~50회까지 가능해요.");
    if (rows.some((t) => t.service === s.id && t.value === value))
      return setMessage("이미 등록된 초대장이에요.");
    if (await run({ op: "add", id: s.id, value, count: +n })) {
      set("");
      count("1");
      setMessage("내 초대장에 등록했어요.");
    }
  }
  return (
    <Page showDisclaimer>
      <Text style={st.title}>어떤 AI 초대장을 등록할까요?</Text>
      <ServiceGrid
        selected={s}
        onSelect={(item) => {
          Keyboard.dismiss();
          select(item);
        }}
      />
      <View style={[st.card, { padding: 16, gap: 12 }]}>
        <Text style={st.title}>{s.name} 초대장 등록</Text>
        <View style={{ gap: 8 }}>
          <Text style={st.text}>
            {s.domains ? "초대 코드 또는 링크" : "초대 코드"}
          </Text>
          <TextInput
            style={st.input}
            placeholder="여기에 붙여넣으세요"
            placeholderTextColor={c.muted}
            value={input}
            onChangeText={set}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text style={st.sub}>
            영문, 숫자, 밑줄, 붙임표로 4~100자
            {s.domains ? " 또는 " + s.domains.join(", ") + " 링크" : ""}
          </Text>
        </View>
        <View style={st.row}>
          <View style={{ flex: 1 }}>
            <Text style={st.text}>공유 횟수</Text>
            <Text style={st.sub}>최대 50회</Text>
          </View>
          <Btn title="−" disabled={+n <= 1} on={() => count(String(+n - 1))} />
          <TextInput
            accessibilityLabel="공유 횟수"
            style={[st.input, { width: 52, padding: 8, textAlign: "center" }]}
            keyboardType="number-pad"
            maxLength={2}
            value={n}
            onChangeText={(x) => count(x.replace(/\D/g, ""))}
          />
          <Btn
            title="＋"
            disabled={+n >= 50}
            on={() => count(String(+n + 1))}
          />
        </View>
        <Btn active title="광고 보고 초대장 등록하기" on={save} />
      </View>
    </Page>
  );
}
