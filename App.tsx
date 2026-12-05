import { StatusBar } from "expo-status-bar";
import { SQLiteProvider } from "expo-sqlite";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { LedgerProvider } from "./components/LedgerContext";
import { TabBar } from "./components/TabBar";
import { DATABASE_NAME, migrateDbIfNeeded } from "./lib/db";
import { colors } from "./lib/theme";
import { CalculatorScreen } from "./screens/CalculatorScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { SavingsScreen } from "./screens/SavingsScreen";
import type { TabKey } from "./screens/tabs";
import { TransactionsScreen } from "./screens/TransactionsScreen";

const Root = () => {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>("utama");

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.body}>
        {tab === "utama" && <DashboardScreen goTo={setTab} />}
        {tab === "transaksi" && <TransactionsScreen />}
        {tab === "simpanan" && <SavingsScreen />}
        {tab === "kalkulator" && <CalculatorScreen />}
      </View>
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
};

const App = () => (
  <SafeAreaProvider>
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
      <LedgerProvider>
        <Root />
      </LedgerProvider>
    </SQLiteProvider>
    <StatusBar style="dark" />
  </SafeAreaProvider>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  body: { flex: 1 },
});

export default App;
