import Ionicons from "@expo/vector-icons/Ionicons";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { SQLiteProvider } from "expo-sqlite";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LedgerProvider } from "./components/LedgerContext";
import { TabBar } from "./components/TabBar";
import { DATABASE_NAME, migrateDbIfNeeded } from "./lib/db";
import { colors } from "./lib/theme";
import { CalculatorScreen } from "./screens/CalculatorScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { SavingsScreen } from "./screens/SavingsScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import type { TabKey } from "./screens/tabs";
import { TransactionsScreen } from "./screens/TransactionsScreen";

const Root = () => {
  const [tab, setTab] = useState<TabKey>("utama");

  return (
    <View style={styles.root}>
      {tab === "utama" && <DashboardScreen goTo={setTab} />}
      {tab === "transaksi" && <TransactionsScreen />}
      {tab === "kalkulator" && <CalculatorScreen />}
      {tab === "simpanan" && <SavingsScreen />}
      {tab === "tetapan" && <SettingsScreen />}
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
};

const App = () => {
  // Load the icon font before the first frame so icons never render blank.
  const [iconsLoaded, iconsError] = useFonts(Ionicons.font);
  if (!iconsLoaded && !iconsError) return <View style={styles.root} />;

  return (
  <SafeAreaProvider>
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
      <LedgerProvider>
        <Root />
      </LedgerProvider>
    </SQLiteProvider>
    <StatusBar style="light" />
  </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
});

export default App;
