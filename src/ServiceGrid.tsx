import { useLocale } from "./Locale";
import { Suggestion } from "./Suggestion";
import React from "react";
import {
  Image,
  Pressable,
  Text,
  View,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { logos } from "./logos";
import { services, Service, serviceName } from "./data/services";
import { preset } from "./config/appPreset";
const c = preset.colors;
export function ServiceGrid({
  items = services,
  selected,
  onSelect,
  active,
}: {
  items?: Service[];
  selected?: Service;
  onSelect: (s: Service) => void;
  active?: (s: Service) => boolean;
}) {
  const { t: tr, language } = useLocale();
  const [open, show] = React.useState(false);
  const { width } = useWindowDimensions();
  return (
    <View style={styles.grid}>
      {items.map((s) => {
        const chosen = s.id === selected?.id;
        const fresh = ["momo", "bird", "click"].includes(s.id);
        const name = serviceName(s, language);
        return (
          <View key={s.id} style={styles.cell}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ selected: chosen }}
              onPress={() => onSelect(s)}
              style={({ pressed }) => [
                styles.tile,
                chosen && styles.selected,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Image
                source={logos[s.id]}
                resizeMode="contain"
                style={styles.logo}
              />
              <Text
                numberOfLines={2}
                adjustsFontSizeToFit
                style={{
                  fontSize: width < 350 ? 10 : 11,
                  textAlign: "center",
                  lineHeight: 13,
                  fontWeight: chosen ? "700" : "500",
                  color: chosen ? "#AF4026" : c.ink,
                }}
              >
                {language === "ko"
                  ? ((
                      {
                        guest: "게스트패스",
                        duet: "듀엣",
                        muse: "뮤즈",
                        bird: "버드",
                        momo: "모모 AI",
                      } as Record<string, string>
                    )[s.id] ?? name)
                  : name}
              </Text>
              {fresh && <Text style={styles.fresh}>NEW</Text>}
              {active?.(s) && !chosen && <View style={styles.dot} />}
              {chosen && <Text style={styles.check}>✓</Text>}
            </Pressable>
          </View>
        );
      })}
      <View style={styles.cell}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr("suggest")}
          onPress={() => show(true)}
          style={({ pressed }) => [
            styles.tile,
            {
              borderStyle: "dashed",
              borderColor: "#CEBFAF",
              backgroundColor: pressed ? c.tint : c.card,
            },
          ]}
        >
          <Text
            style={{
              color: c.muted,
              fontSize: 23,
              fontWeight: "700",
              width: 29,
              lineHeight: 29,
              borderRadius: 17,
              textAlign: "center",
              backgroundColor: c.bg,
            }}
          >
            ?
          </Text>
          <Text
            numberOfLines={2}
            style={{
              fontSize: width < 350 ? 9 : 10,
              textAlign: "center",
              color: "#6E655B",
              fontWeight: "600",
            }}
          >
            {tr("suggest")}
          </Text>
        </Pressable>
      </View>
      {open && <Suggestion close={() => show(false)} />}
    </View>
  );
}
const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -3 },
  cell: { width: "20%", padding: 3 },
  tile: {
    height: 71,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 11,
    paddingBottom: 6,
    gap: 3,
    borderRadius: 16,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.line,
  },
  selected: {
    backgroundColor: "#FFF4EB",
    borderColor: c.coral,
    borderWidth: 2,
    paddingTop: 10,
  },
  logo: {
    width: 29,
    height: 29,
    borderRadius: 10,
    borderColor: c.line,
    borderWidth: 1,
    backgroundColor: c.card,
  },
  fresh: {
    position: "absolute",
    top: 3,
    left: 3,
    fontSize: 8,
    fontWeight: "800",
    color: "#A03920",
    backgroundColor: "#FFE9DA",
    borderRadius: 5,
    paddingHorizontal: 3,
    lineHeight: 12,
  },
  dot: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 10,
    height: 10,
    borderWidth: 2,
    borderColor: "#D5F3E6",
    borderRadius: 5,
    backgroundColor: c.mint,
  },
  check: {
    position: "absolute",
    right: 2,
    top: 2,
    width: 16,
    height: 16,
    lineHeight: 16,
    textAlign: "center",
    borderRadius: 8,
    color: c.card,
    backgroundColor: c.coral,
    fontSize: 11,
    fontWeight: "800",
  },
});
