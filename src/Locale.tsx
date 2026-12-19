import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Modal,
  View,
  Pressable,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  resolveLocale,
  languages,
  languageNames,
  translator,
  type Language,
} from "./i18n";
import { preset } from "./config/appPreset";
const c = preset.colors;
const storageKey = "invite.language";
type Locale = {
  language: Language;
  museJoin: string;
  t: ReturnType<typeof translator>;
  choose: (l: Language) => Promise<void>;
};
const Context = createContext<Locale | null>(null);
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [selection, set] = useState<ReturnType<typeof resolveLocale>>();
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(storageKey)
      .catch(() => null)
      .then((saved) => {
        if (alive) set(resolveLocale(saved));
      });
    return () => {
      alive = false;
    };
  }, []);
  const locale = useMemo(
    () =>
      selection && {
        ...selection,
        t: translator(selection.language),
        choose: async (l: Language) => {
          await AsyncStorage.setItem(storageKey, l);
          set(resolveLocale(l));
        },
      },
    [selection],
  );
  return locale ? (
    <Context.Provider value={locale}>{children}</Context.Provider>
  ) : null;
}
export const useLocale = () => useContext(Context)!;
export function LanguageButton() {
  const { language, t, choose } = useLocale();
  const [open, show] = useState(false),
    [failed, fail] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("language")}
        hitSlop={5}
        style={styles.button}
        onPress={() => {
          fail(false);
          show(true);
        }}
      >
        <Text style={{ color: c.ink, fontWeight: "600", fontSize: 12 }}>
          🌐 {language.toUpperCase()}
        </Text>
      </Pressable>
      <Modal
        transparent
        visible={open}
        animationType="fade"
        onRequestClose={() => show(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityLabel={t("close")}
            onPress={() => show(false)}
          />
          <View style={styles.sheet}>
            <View style={styles.row}>
              <Text style={{ fontWeight: "700", color: c.ink, fontSize: 18 }}>
                {t("language")}
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                accessibilityLabel={t("close")}
                onPress={() => show(false)}
              >
                <Text style={{ color: c.muted, fontSize: 22 }}>×</Text>
              </Pressable>
            </View>
            {failed && <Text style={{ color: c.red }}>{t("saveFail")}</Text>}
            <ScrollView>
              {languages.map((l) => (
                <Pressable
                  key={l}
                  accessibilityRole="button"
                  accessibilityState={{ selected: l === language }}
                  style={styles.row}
                  onPress={async () => {
                    try {
                      await choose(l);
                      show(false);
                    } catch {
                      fail(true);
                    }
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "500",
                      color: l === language ? c.blue : c.ink,
                    }}
                  >
                    {languageNames[l]}
                  </Text>
                  <Text style={{ color: l === language ? c.blue : c.muted }}>
                    {l === language ? "✓" : l.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
const styles = StyleSheet.create({
  button: {
    backgroundColor: c.card,
    borderColor: c.line,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: "#191F2866",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: c.card,
    width: "100%",
    maxWidth: 360,
    maxHeight: "90%",
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: c.line,
  },
});
