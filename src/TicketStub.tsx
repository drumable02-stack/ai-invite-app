import React from "react";
import { View, StyleSheet, type ViewStyle, type StyleProp } from "react-native";
import { preset } from "./config/appPreset";
const c = preset.colors;

// Mask the card border behind the cutouts, including on Android.
export function TicketStub({
  children,
  style,
  paper = c.card,
  canvas = c.bg,
  tearFromBottom,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  paper?: string;
  canvas?: string;
  tearFromBottom?: number;
}) {
  const borderColor =
    paper === c.tint ? "#EACCB4" : paper === c.softMint ? "#BEDBCE" : c.line;
  return (
    <View style={[styles.stub, { backgroundColor: paper, borderColor }, style]}>
      {children}
      {(["left", "right"] as const).map((side) => (
        <View
          key={side}
          pointerEvents="none"
          style={[
            styles.mask,
            { [side]: -1 },
            tearFromBottom !== undefined && {
              top: undefined,
              bottom: tearFromBottom - 9,
            },
          ]}
        >
          <View
            style={[
              styles.cut,
              { [side]: -9, backgroundColor: canvas, borderColor },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

// Separate segments work on native platforms that do not render one dashed edge.
export function Perforation({ vertical = false }: { vertical?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={vertical ? styles.vertical : styles.horizontal}
    >
      {Array.from({ length: vertical ? 7 : 26 }, (_, i) => (
        <View key={i} style={{ backgroundColor: "#D9C9B8", flex: 1 }} />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  stub: { borderWidth: 1, borderRadius: 20, padding: 15, gap: 10 },
  mask: {
    position: "absolute",
    top: "50%",
    marginTop: -9,
    width: 10,
    height: 18,
    overflow: "hidden",
  },
  cut: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
  },
  horizontal: { flexDirection: "row", gap: 4, height: 1 },
  vertical: { alignSelf: "stretch", width: 1, gap: 4, marginVertical: -12 },
});
