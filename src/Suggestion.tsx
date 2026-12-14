import React, { useState, useRef } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { sendSuggestion, useStore } from "./store";
import { Btn, c, st } from "./ui";
import { demo } from "./ads";

export function Suggestion({ close }: { close: () => void }) {
  const [name, setName] = useState(""),
    [details, setDetails] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { setMessage } = useStore();
  const { bottom } = useSafeAreaInsets();
  async function submit() {
    if (lock.current) return;
    lock.current = true;
    Keyboard.dismiss();
    setBusy(true);
    setError("");
    try {
      await sendSuggestion(name, details);
      close();
      setMessage("제안을 보냈어요! 검토 후 추가할게요");
    } catch (e) {
      setError(
        e instanceof Error && /^(AI |[가-힣])/.test(e.message)
          ? e.message
          : "제안을 보내지 못했어요. 다시 시도해 주세요.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function dismiss() {
    if (!lock.current) close();
  }
  return (
    <Modal transparent visible animationType="fade" onRequestClose={dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "#191F2866",
        }}
      >
        <Pressable
          accessibilityLabel="제안 닫기"
          onPress={dismiss}
          style={{ flex: 1 }}
        />
        <View
          style={{
            alignSelf: "center",
            maxWidth: 560,
            width: "100%",
            maxHeight: "94%",
            backgroundColor: c.card,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: 20,
              paddingBottom: bottom + 20,
              gap: 14,
            }}
          >
            <View style={[st.row, { flexWrap: "nowrap" }]}>
              <Text accessibilityRole="header" style={[st.title, { flex: 1 }]}>
                원하는 AI 비서를 알려주세요
              </Text>
              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                disabled={busy}
                onPress={dismiss}
              >
                <Text style={st.sub}>닫기</Text>
              </Pressable>
            </View>
            <Text style={st.text}>AI 서비스 이름 (필수)</Text>
            <TextInput
              accessibilityLabel="AI 서비스 이름"
              editable={!busy}
              style={st.input}
              placeholderTextColor={c.muted}
              placeholder="예: 퍼플렉시티, 젠스파크"
              value={name}
              onChangeText={setName}
              maxLength={80}
            />
            <Text style={st.text}>공식 링크 또는 간단한 설명 (선택)</Text>
            <TextInput
              accessibilityLabel="공식 링크 또는 간단한 설명"
              editable={!busy}
              style={[st.input, { minHeight: 84, textAlignVertical: "top" }]}
              placeholderTextColor={c.muted}
              placeholder="어떤 일을 도와주는 AI인가요?"
              multiline
              value={details}
              onChangeText={setDetails}
              maxLength={500}
            />
            {demo && (
              <Text style={st.sub}>
                테스트 모드에서는 이 기기에만 저장돼요.
              </Text>
            )}
            {!!error && (
              <Text accessibilityRole="alert" style={{ color: c.red }}>
                {error}
              </Text>
            )}
            {busy ? (
              <View style={[st.row, { justifyContent: "center", height: 46 }]}>
                <ActivityIndicator color={c.blue} />
                <Text style={st.text}>광고 시청 후 제안을 보내요</Text>
              </View>
            ) : (
              <Btn active title="광고 보고 제안 보내기" on={submit} />
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
