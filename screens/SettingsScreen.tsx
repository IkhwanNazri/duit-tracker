import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLedger } from "../components/LedgerContext";
import { ScreenBackground } from "../components/ScreenBackground";
import { TAB_BAR_SPACE } from "../components/TabBar";
import { Button, Card, Field, Icon, IconCircle, Txt, type IconName } from "../components/ui";
import { colors, space } from "../lib/theme";
import { openPermissionSettings } from "../modules/notification-listener/src";

const Row = ({ icon, title, value, onPress, tone = colors.blue }: {
  icon: IconName;
  title: string;
  value?: string;
  onPress: () => void;
  tone?: string;
}) => (
  <Pressable onPress={onPress} style={styles.row}>
    <IconCircle name={icon} color={tone} bg={tone === colors.blue ? colors.blueSoft : colors.coralSoft} />
    <View style={{ flex: 1 }}>
      <Txt variant="strong">{title}</Txt>
      {value ? (
        <Txt variant="caption" color={colors.muted}>
          {value}
        </Txt>
      ) : null}
    </View>
    <Icon name="chevron-forward" size={18} color={colors.faint} />
  </Pressable>
);

export const SettingsScreen = () => {
  const insets = useSafeAreaInsets();
  const { ownerName, saveOwnerName, hasPermission, reprocessAll, raw, transactions } = useLedger();
  const [name, setName] = useState(ownerName);
  useEffect(() => setName(ownerName), [ownerName]);

  return (
    <View style={{ flex: 1 }}>
      <ScreenBackground height={300} />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg }]}>
        <Txt variant="title" color={colors.white}>
          Tetapan
        </Txt>

        <Card style={{ gap: space.md }}>
          <View style={styles.cardHead}>
            <IconCircle name="person" />
            <Txt variant="heading">Nama penuh</Txt>
          </View>
          <Field
            label="Untuk kenal pindahan ke akaun sendiri"
            value={name}
            onChangeText={setName}
            autoCapitalize="characters"
            placeholder="NAMA SEPERTI DALAM BANK"
          />
          <Button icon="checkmark-circle" label="Simpan" onPress={() => void saveOwnerName(name)} />
        </Card>

        <Card style={{ paddingVertical: space.sm }}>
          <Row
            icon={hasPermission ? "notifications" : "notifications-off"}
            title="Akses notifikasi"
            value={hasPermission ? "Hidup" : "Mati — tekan untuk hidupkan"}
            tone={hasPermission ? colors.blue : colors.out}
            onPress={openPermissionSettings}
          />
          <Row
            icon="refresh-circle"
            title="Proses semula notifikasi"
            value={`${raw.length} notifikasi · ${transactions.length} transaksi`}
            onPress={() => void reprocessAll().then(() => Alert.alert("Siap", "Semua notifikasi diproses semula."))}
          />
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: TAB_BAR_SPACE, gap: space.lg },
  cardHead: { flexDirection: "row", alignItems: "center", gap: space.md },
  row: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md },
});
