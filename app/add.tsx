import React, { useState } from "react";
import {
  Text,
  TextInput,
  View,
  Pressable,
  ScrollView,
  Modal,
  Keyboard,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { services, Service } from "../src/data/services";
import { Page, Btn, c, st, Brand } from "../src/ui";
import { useStore } from "../src/store";
import { valid } from "../src/model";
export default function Add() {
  const [s, select] = useState<Service>(),
    [input, set] = useState(""),
    [n, count] = useState("1"),
    [open, show] = useState(false);
  const { rows, run, setMessage } = useStore();
  const { bottom } = useSafeAreaInsets();
  async function save() {
    Keyboard.dismiss();
    const value = input.trim();
    if (!s) return setMessage("먼저 AI 서비스를 선택해 주세요.");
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
    <Page guide="코드와 횟수를 적고 광고를 보면 등록돼요">
      <View style={st.card}>
        <Text style={st.title}>초대장 등록</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            Keyboard.dismiss();
            show(true);
          }}
          style={[st.row, st.input]}
        >
          {s ? (
            <Brand s={s} />
          ) : (
            <Text style={[st.text, { flex: 1, fontWeight: "600" }]}>
              AI 서비스 선택하기
            </Text>
          )}
          <Ionicons name="chevron-down" color={c.muted} size={20} />
        </Pressable>
        <View style={{ gap: 8 }}>
          <Text style={st.text}>
            {s?.domains ? "초대 코드 또는 링크" : "초대 코드"}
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
            {s?.domains ? " 또는 " + s.domains.join(", ") + " 링크" : ""}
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
      <Modal
        transparent
        visible={open}
        animationType="slide"
        onRequestClose={() => show(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "#191F2866",
          }}
        >
          <Pressable
            accessibilityLabel="닫기"
            style={{ flex: 1 }}
            onPress={() => show(false)}
          />
          <View
            style={{
              height: "82%",
              overflow: "hidden",
              backgroundColor: c.card,
              borderTopLeftRadius: 26,
              borderTopRightRadius: 26,
              padding: 20,
              paddingBottom: bottom + 16,
            }}
          >
            <View
              style={[
                st.row,
                {
                  justifyContent: "space-between",
                  backgroundColor: c.card,
                  paddingBottom: 12,
                  borderBottomColor: c.line,
                  borderBottomWidth: 1,
                },
              ]}
            >
              <Text style={st.title}>AI 서비스 선택하기</Text>
              <Btn title="닫기" on={() => show(false)} />
            </View>
            <ScrollView
              style={{ flex: 1, overflow: "hidden", marginTop: 8 }}
              contentContainerStyle={{ paddingTop: 2 }}
              showsVerticalScrollIndicator={false}
            >
              {services.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  style={[
                    st.row,
                    {
                      paddingVertical: 14,
                      borderBottomColor: c.line,
                      borderBottomWidth: 1,
                    },
                  ]}
                  onPress={() => {
                    select(item);
                    show(false);
                  }}
                >
                  <Brand s={item} detail />
                  <Ionicons
                    name={s === item ? "checkmark-circle" : "chevron-forward"}
                    color={s === item ? c.blue : c.muted}
                    size={19}
                  />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Page>
  );
}
