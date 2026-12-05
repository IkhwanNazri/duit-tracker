import { StatusBar } from "expo-status-bar";
import { SQLiteProvider } from "expo-sqlite";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { HomeScreen } from "./components/HomeScreen";
import { DATABASE_NAME, migrateDbIfNeeded } from "./lib/db";

const App = () => (
  <SafeAreaProvider>
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
      <HomeScreen />
    </SQLiteProvider>
    <StatusBar style="dark" />
  </SafeAreaProvider>
);

export default App;
