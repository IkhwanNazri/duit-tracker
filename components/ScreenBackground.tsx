import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { gradients } from "../lib/theme";

/** Blue sky gradient behind the top of a screen, fading into the page background. */
export const ScreenBackground = ({ height = 420 }: { height?: number }) => (
  <View style={[styles.wrap, { height }]} pointerEvents="none">
    <LinearGradient colors={gradients.header} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
    <View style={[styles.cloud, { width: 260, height: 260, top: -90, right: -80 }]} />
    <View style={[styles.cloud, { width: 180, height: 180, top: 120, left: -70, opacity: 0.5 }]} />
  </View>
);

const styles = StyleSheet.create({
  wrap: { position: "absolute", top: 0, left: 0, right: 0 },
  cloud: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.1)" },
});
