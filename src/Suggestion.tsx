import { errorKey } from "./i18n";
import { useLocale } from "./Locale";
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
  const { t: tr } = useLocale();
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
      setMessage(tr("sent"));
    } catch (e) {
      setError(tr(errorKey(e, "sendFail")));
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
          backgroundColor: "#1F1C1866",
        }}
      >
        <Pressable
          accessibilityLabel={tr("close")}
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
                {tr("suggestTitle")}
              </Text>
              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                disabled={busy}
                onPress={dismiss}
              >
                <Text style={st.sub}>{tr("close")}</Text>
              </Pressable>
            </View>
            <Text style={st.text}>{tr("required")}</Text>
            <TextInput
              accessibilityLabel={tr("required")}
              editable={!busy}
              style={st.input}
              placeholderTextColor={c.muted}
              placeholder={tr("sample")}
              value={name}
              onChangeText={setName}
              maxLength={80}
            />
            <Text style={st.text}>{tr("optional")}</Text>
            <TextInput
              accessibilityLabel={tr("optional")}
              editable={!busy}
              style={[st.input, { minHeight: 84, textAlignVertical: "top" }]}
              placeholderTextColor={c.muted}
              placeholder={tr("what")}
              multiline
              value={details}
              onChangeText={setDetails}
              maxLength={500}
            />
            {demo && <Text style={st.sub}>{tr("local")}</Text>}
            {!!error && (
              <Text accessibilityRole="alert" style={{ color: c.red }}>
                {error}
              </Text>
            )}
            {busy ? (
              <View style={[st.row, { justifyContent: "center", height: 46 }]}>
                <ActivityIndicator color={c.coral} />
                <Text style={st.text}>{tr("sending")}</Text>
              </View>
            ) : (
              <Btn active title={tr("submit")} on={submit} />
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
