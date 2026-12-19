import { useLocale } from "../src/Locale";
import React, { useState } from "react";
import { Text, TextInput, View, Keyboard } from "react-native";
import { ServiceGrid } from "../src/ServiceGrid";
import { services, Service, serviceName } from "../src/data/services";
import { Page, Btn, c, st } from "../src/ui";
import { useStore } from "../src/store";
import { valid, normalizeInvite } from "../src/model";
export default function Add() {
  const { t: tr, language, museJoin } = useLocale();
  const [s, select] = useState<Service>(services[0]),
    [input, set] = useState(""),
    [n, count] = useState("1");
  const { rows, run, setMessage } = useStore();

  async function save() {
    Keyboard.dismiss();
    const value = normalizeInvite(input);

    if (!valid(value, s.domains)) return setMessage(tr("invalid"));
    if (!/^([1-9]|[1-4][0-9]|50)$/.test(n)) return setMessage(tr("limit"));
    if (rows.some((t) => t.service === s.id && t.value === value))
      return setMessage(tr("dup"));
    if (await run({ op: "add", id: s.id, value, count: +n })) {
      set("");
      count("1");
      setMessage(tr("posted"));
    }
  }
  return (
    <Page showDisclaimer>
      <Text style={st.title}>{tr("addHeading")}</Text>
      <ServiceGrid
        selected={s}
        onSelect={(item) => {
          Keyboard.dismiss();
          select(item);
        }}
      />
      <View style={[st.card, { padding: 16, gap: 12 }]}>
        <Text style={st.title}>
          {tr("addTitle", { name: serviceName(s, language) })}
        </Text>
        {s.id === "click" && (
          <Text style={[st.sub, { color: c.red }]}>{tr("androidOnly")}</Text>
        )}
        <View style={{ gap: 8 }}>
          <Text style={st.text}>{tr("codeLink")}</Text>
          <TextInput
            multiline
            style={[st.input, { maxHeight: 120 }]}
            placeholder={tr("paste")}
            placeholderTextColor={c.muted}
            value={input}
            onChangeText={set}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text style={st.sub}>{tr("format")}</Text>
          {s.id === "muse" && (
            <Text style={[st.sub, { fontSize: 12 }]}>{museJoin}</Text>
          )}
        </View>
        <View style={st.row}>
          <View style={{ flex: 1 }}>
            <Text style={st.text}>{tr("count")}</Text>
            <Text style={st.sub}>{tr("max")}</Text>
          </View>
          <Btn title="−" disabled={+n <= 1} on={() => count(String(+n - 1))} />
          <TextInput
            accessibilityLabel={tr("count")}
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
        <Btn active title={tr("post")} on={save} />
      </View>
    </Page>
  );
}
