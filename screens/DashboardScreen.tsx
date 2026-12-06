import { LinearGradient } from "expo-linear-gradient";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BalanceCarousel } from "../components/BalanceCarousel";
import { useLedger } from "../components/LedgerContext";
import { ScreenBackground } from "../components/ScreenBackground";
import { TAB_BAR_SPACE } from "../components/TabBar";
import { TransactionItem } from "../components/TransactionItem";
import { Card, Icon, IconButton, IconCircle, ProgressBar, Txt } from "../components/ui";
import { formatRM, formatRMShort, MONTHS } from "../lib/format";
import { goalProgress } from "../lib/goals";
import { daysUntil, monthlySen, nextRenewal } from "../lib/subscriptions";
import { colors, gradients, radius, shadow, space } from "../lib/theme";
import { openPermissionSettings } from "../modules/notification-listener/src";
import type { TabKey } from "./tabs";

const DAYS = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];

const firstNames = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).join(" ");

export const DashboardScreen = ({ goTo }: { goTo: (tab: TabKey) => void }) => {
  const {
    summary,
    accounts,
    balances,
    transactions,
    goals,
    subscriptions,
    fx,
    hasPermission,
    ownerName,
    refreshing,
    refresh,
    saveBalance,
  } = useLedger();

  const insets = useSafeAreaInsets();
  const now = new Date();
  const totals = goals.reduce(
    (acc, g) => {
      const p = goalProgress({
        targetSen: g.target_sen,
        initialSen: g.initial_sen,
        entriesSen: g.entries_sen,
        months: g.months,
        createdAt: g.created_at,
      });
      return { collected: acc.collected + Math.min(p.collectedSen, g.target_sen), target: acc.target + g.target_sen };
    },
    { collected: 0, target: 0 },
  );
  const goalRatio = totals.target > 0 ? totals.collected / totals.target : 0;

  const subsMonthly = subscriptions.reduce(
    (sum, s) =>
      sum +
      monthlySen({ amountMinor: s.amount_minor, currency: s.currency, cycle: s.cycle, anchorDate: s.anchor_date }, fx.rate, fx.feePercent),
    0,
  );
  const nextSub = subscriptions
    .map((s) => ({ s, due: nextRenewal({ anchorDate: s.anchor_date, cycle: s.cycle }) }))
    .sort((a, b) => a.due.getTime() - b.due.getTime())[0];

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: TAB_BAR_SPACE }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />}
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Txt variant="title" color={colors.white}>
              {(ownerName.trim()[0] ?? "D").toUpperCase()}
            </Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="label" color="rgba(255,255,255,0.85)">
              Selamat datang,
            </Txt>
            <Txt variant="heading" color={colors.white} numberOfLines={1}>
              {ownerName ? firstNames(ownerName) : "Duit Tracker"}
            </Txt>
          </View>
          <View>
            <IconButton
              name={hasPermission ? "notifications" : "notifications-off"}
              onPress={hasPermission ? () => void refresh() : openPermissionSettings}
            />
            {!hasPermission && <View style={styles.alertDot} />}
          </View>
        </View>

        <View style={styles.titleRow}>
          <Txt variant="hero" color={colors.white} style={styles.bigTitle}>
            Duit{"\n"}Tracker
          </Txt>
          <View style={styles.dateBox}>
            <Txt variant="hero" color={colors.white} style={{ fontSize: 52, lineHeight: 56 }}>
              {now.getDate()}
            </Txt>
            <Txt variant="strong" color={colors.white}>
              {DAYS[now.getDay()]}
            </Txt>
            <Txt variant="caption" color="rgba(255,255,255,0.8)">
              {MONTHS[now.getMonth()]} {now.getFullYear()}
            </Txt>
          </View>
        </View>

        {!hasPermission && (
          <Pressable onPress={openPermissionSettings} style={styles.warn}>
            <Icon name="warning" size={20} color={colors.blueInk} />
            <Txt variant="strong" color={colors.blueInk} style={{ flex: 1 }}>
              Hidupkan akses notifikasi
            </Txt>
            <Icon name="chevron-forward" size={18} color={colors.blueInk} />
          </Pressable>
        )}

        <BalanceCarousel balances={balances} accounts={accounts} onSave={saveBalance} />

        <View style={styles.tiles}>
          <LinearGradient colors={gradients.coral} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tallTile}>
            <View style={[styles.tileBubble, { width: 140, height: 140, top: -40, right: -50 }]} />
            <View style={styles.tilePill}>
              <Icon name="arrow-up-circle" size={16} color={colors.white} />
              <Txt variant="label" color={colors.white}>
                Keluar
              </Txt>
            </View>
            <Txt variant="display" color={colors.white} style={{ marginTop: "auto" }}>
              {formatRMShort(summary.outSen)}
            </Txt>
            <Txt variant="caption" color="rgba(255,255,255,0.9)">
              bulan ini
            </Txt>
          </LinearGradient>

          <View style={styles.tileColumn}>
            <Card style={styles.smallTile}>
              <View style={styles.tileHead}>
                <Txt variant="heading">Masuk</Txt>
                <IconCircle name="arrow-down" bg={colors.greenSoft} color={colors.green} size={34} />
              </View>
              <Txt variant="title" color={colors.green}>
                {formatRMShort(summary.inSen)}
              </Txt>
            </Card>

            <Pressable onPress={() => goTo("simpanan")} style={{ flex: 1 }}>
              <LinearGradient colors={gradients.yellow} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.smallTile}>
                <View style={styles.tileHead}>
                  <Txt variant="heading" color={colors.blueInk}>
                    Sasaran
                  </Txt>
                  <IconCircle name="flag" bg="rgba(255,255,255,0.7)" color={colors.blueInk} size={34} />
                </View>
                <Txt variant="title" color={colors.blueInk}>
                  {goals.length ? `${Math.round(goalRatio * 100)}%` : "—"}
                </Txt>
                <ProgressBar ratio={goalRatio} track="rgba(255,255,255,0.7)" fill={colors.blueInk} height={6} />
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <Pressable onPress={() => goTo("simpanan")} style={styles.subsCard}>
          <IconCircle name="repeat" bg={colors.blueSoft} color={colors.violet} size={44} />
          <View style={{ flex: 1 }}>
            <Txt variant="strong">Langganan</Txt>
            <Txt variant="caption" color={colors.muted} numberOfLines={1}>
              {nextSub
                ? `${nextSub.s.icon} ${nextSub.s.name} · ${daysUntil(nextSub.due) === 0 ? "hari ini" : `${daysUntil(nextSub.due)} hari lagi`}`
                : "Tambah Claude, ChatGPT…"}
            </Txt>
          </View>
          <Txt variant="heading" color={colors.violet}>
            {formatRMShort(subsMonthly)}
          </Txt>
          <Icon name="chevron-forward" size={18} color={colors.faint} />
        </Pressable>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Txt variant="heading">Transaksi terkini</Txt>
            <Pressable onPress={() => goTo("transaksi")} style={styles.link} hitSlop={8}>
              <Txt variant="label" color={colors.blue}>
                Semua
              </Txt>
              <Icon name="chevron-forward" size={16} color={colors.blue} />
            </Pressable>
          </View>
          <Card style={{ paddingVertical: space.xs }}>
            {transactions.length === 0 ? (
              <View style={styles.empty}>
                <IconCircle name="receipt-outline" />
                <Txt variant="label" color={colors.muted}>
                  Belum ada transaksi
                </Txt>
              </View>
            ) : (
              transactions.slice(0, 5).map((t) => <TransactionItem key={t.id} item={t} />)
            )}
          </Card>
          {summary.internalCount > 0 ? (
            <View style={styles.note}>
              <Icon name="swap-horizontal" size={14} color={colors.muted} />
              <Txt variant="caption" color={colors.muted}>
                {summary.internalCount} pindahan sendiri tak dikira · baki bersih {formatRM(summary.inSen - summary.outSen)}
              </Txt>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.violet,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  alertDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.coral,
    borderWidth: 2,
    borderColor: colors.white,
  },
  titleRow: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: space.lg, marginBottom: space.lg },
  bigTitle: { flex: 1, fontSize: 40, lineHeight: 44 },
  dateBox: { alignItems: "flex-end" },
  warn: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    backgroundColor: colors.yellow,
    borderRadius: radius.md,
    padding: space.md,
    marginHorizontal: space.lg,
    marginBottom: space.md,
  },
  tiles: { flexDirection: "row", gap: space.md, paddingHorizontal: space.lg, marginTop: space.lg },
  tallTile: { flex: 1, minHeight: 200, borderRadius: radius.lg, padding: space.lg, overflow: "hidden", ...shadow },
  tileBubble: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.18)" },
  tilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tileColumn: { flex: 1, gap: space.md },
  smallTile: { flex: 1, borderRadius: radius.lg, padding: space.lg, gap: space.sm, justifyContent: "space-between" },
  tileHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  section: { paddingHorizontal: space.lg, marginTop: space.xl, gap: space.md },
  subsCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginHorizontal: space.lg,
    marginTop: space.md,
    ...shadow,
    shadowOpacity: 0.07,
  },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  link: { flexDirection: "row", alignItems: "center", gap: 2 },
  empty: { alignItems: "center", gap: space.sm, paddingVertical: space.xl },
  note: { flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "center" },
});
