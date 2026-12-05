import { useEffect, useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useLedger } from "../components/LedgerContext";
import { TransactionItem } from "../components/TransactionItem";
import { Button, Card, Field, ProgressBar, SourceBadge, Txt } from "../components/ui";
import { formatMonthYear, formatRM, formatRMShort } from "../lib/format";
import { goalProgress } from "../lib/goals";
import { colors, radius, SOURCES, sourceStyle, space } from "../lib/theme";
import { openPermissionSettings } from "../modules/notification-listener/src";
import type { TabKey } from "./tabs";

export const DashboardScreen = ({ goTo }: { goTo: (tab: TabKey) => void }) => {
  const { summary, accounts, transactions, goals, hasPermission, ownerName, refreshing, refresh, saveOwnerName, reprocessAll } =
    useLedger();
  const [nameDraft, setNameDraft] = useState(ownerName);
  useEffect(() => setNameDraft(ownerName), [ownerName]);

  const net = summary.inSen - summary.outSen;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />}
    >
      <View style={styles.hero}>
        <Txt variant="label" color={colors.yellow}>
          {formatMonthYear(new Date())}
        </Txt>
        <Txt variant="caption" color="#B8C4E0" style={{ marginTop: space.md }}>
          Baki bersih bulan ini
        </Txt>
        <Txt variant="display" color={colors.white}>
          {net < 0 ? "−" : ""}
          {formatRM(Math.abs(net))}
        </Txt>
        <View style={styles.heroRow}>
          <View style={styles.heroCell}>
            <Txt variant="caption" color="#B8C4E0">
              ↓ Duit masuk
            </Txt>
            <Txt variant="heading" color={colors.white}>
              {formatRM(summary.inSen)}
            </Txt>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroCell}>
            <Txt variant="caption" color="#B8C4E0">
              ↑ Duit keluar
            </Txt>
            <Txt variant="heading" color={colors.yellow}>
              {formatRM(summary.outSen)}
            </Txt>
          </View>
        </View>
        {summary.internalCount > 0 ? (
          <Txt variant="caption" color="#8FA0C8" style={{ marginTop: space.md }}>
            {summary.internalCount} pindahan antara akaun sendiri tidak dikira.
          </Txt>
        ) : null}
      </View>

      {!hasPermission && (
        <Pressable onPress={openPermissionSettings} style={styles.warn}>
          <Txt variant="strong" color={colors.navyDeep}>
            Akses notifikasi dimatikan
          </Txt>
          <Txt variant="caption" color={colors.navyDeep}>
            Tekan sini dan hidupkan Duit Tracker supaya transaksi direkod.
          </Txt>
        </Pressable>
      )}

      <Txt variant="heading" style={styles.sectionTitle}>
        Akaun bulan ini
      </Txt>
      <View style={styles.accounts}>
        {SOURCES.map((source) => {
          const a = accounts.find((x) => x.source === source);
          return (
            <Card key={source} style={styles.accountCard}>
              <SourceBadge source={source} size={30} />
              <Txt variant="label" numberOfLines={1} style={{ marginTop: space.sm }}>
                {sourceStyle[source].label}
              </Txt>
              <Txt variant="caption" color={colors.in}>
                +{formatRMShort(a?.inSen ?? 0)}
              </Txt>
              <Txt variant="caption" color={colors.out}>
                −{formatRMShort(a?.outSen ?? 0)}
              </Txt>
            </Card>
          );
        })}
      </View>

      <View style={styles.sectionHeader}>
        <Txt variant="heading">Sasaran</Txt>
        <Button kind="ghost" label="Semua →" onPress={() => goTo("simpanan")} />
      </View>
      {goals.length === 0 ? (
        <Card>
          <Txt variant="body" color={colors.muted}>
            Belum ada sasaran. Tambah simpanan kahwin atau hutang kereta di tab Simpanan.
          </Txt>
        </Card>
      ) : (
        goals.slice(0, 3).map((g) => {
          const p = goalProgress({
            targetSen: g.target_sen,
            initialSen: g.initial_sen,
            entriesSen: g.entries_sen,
            months: g.months,
            createdAt: g.created_at,
          });
          return (
            <Card key={g.id} style={{ gap: space.sm, marginBottom: space.sm }}>
              <View style={styles.spread}>
                <Txt variant="strong">{g.name}</Txt>
                <Txt variant="caption" color={colors.muted}>
                  {Math.round(p.ratio * 100)}%
                </Txt>
              </View>
              <ProgressBar ratio={p.ratio} />
              <Txt variant="caption" color={colors.muted}>
                {p.done
                  ? "Sasaran tercapai"
                  : `${formatRMShort(p.monthlyNeededSen)}/bulan · baki ${formatRMShort(p.remainingSen)}`}
              </Txt>
            </Card>
          );
        })
      )}

      <View style={styles.sectionHeader}>
        <Txt variant="heading">Transaksi terkini</Txt>
        <Button kind="ghost" label="Semua →" onPress={() => goTo("transaksi")} />
      </View>
      <Card style={{ paddingVertical: space.xs }}>
        {transactions.length === 0 ? (
          <Txt variant="body" color={colors.muted} style={{ paddingVertical: space.md }}>
            Belum ada transaksi.
          </Txt>
        ) : (
          transactions.slice(0, 5).map((t) => <TransactionItem key={t.id} item={t} />)
        )}
      </Card>

      <Txt variant="heading" style={styles.sectionTitle}>
        Tetapan
      </Txt>
      <Card style={{ gap: space.md }}>
        <Field
          label="Nama penuh anda"
          hint="Untuk kenal pindahan ke akaun sendiri (cth. Maybank → TNG) supaya tak dikira belanja."
          value={nameDraft}
          onChangeText={setNameDraft}
          autoCapitalize="characters"
          placeholder="Nama seperti dalam akaun bank"
        />
        <Button kind="secondary" label="Simpan nama" onPress={() => void saveOwnerName(nameDraft)} />
        <Button
          kind="ghost"
          label="Proses semula semua notifikasi"
          onPress={() =>
            void reprocessAll().then(() => Alert.alert("Siap", "Semua notifikasi telah diproses semula."))
          }
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.sm },
  hero: { backgroundColor: colors.navy, borderRadius: radius.lg, padding: space.xl },
  heroRow: {
    flexDirection: "row",
    marginTop: space.lg,
    paddingTop: space.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
  },
  heroCell: { flex: 1, gap: 2 },
  heroDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.12)", marginHorizontal: space.lg },
  warn: { backgroundColor: colors.yellow, borderRadius: radius.md, padding: space.lg, gap: 2 },
  sectionTitle: { marginTop: space.lg, marginBottom: space.xs },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: space.md },
  accounts: { flexDirection: "row", gap: space.sm },
  accountCard: { flex: 1, padding: space.md, gap: 2 },
  spread: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
