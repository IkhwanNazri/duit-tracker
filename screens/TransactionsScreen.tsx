import { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, SectionList, Share, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLedger } from "../components/LedgerContext";
import { TransactionItem } from "../components/TransactionItem";
import { ScreenBackground } from "../components/ScreenBackground";
import { TAB_BAR_SPACE } from "../components/TabBar";
import { Chip, IconCircle, Pill, Segmented, SourceBadge, Txt, type IconName } from "../components/ui";
import type { RawNotificationRow, TransactionRow } from "../lib/db";
import { formatDateTime, formatDayLabel, formatRM } from "../lib/format";
import type { Source } from "../lib/parsers";
import { colors, radius, shadow, SOURCES, sourceStyle, space } from "../lib/theme";

type View_ = "transaksi" | "notifikasi";
type Filter = "semua" | Source;

const groupByDay = (items: TransactionRow[]) => {
  const groups = new Map<string, TransactionRow[]>();
  for (const t of items) {
    const key = formatDayLabel(t.occurred_at);
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  return [...groups.entries()].map(([title, data]) => ({ title, data }));
};

const rawResult = (r: RawNotificationRow): { label: string; bg: string; fg: string; icon: IconName } => {
  if (r.direction === null || r.amount_sen === null) {
    return { label: "Belum dikenali", bg: colors.bg, fg: colors.muted, icon: "help-circle" };
  }
  if (r.is_internal) {
    return { label: `Pindahan sendiri ${formatRM(r.amount_sen)}`, bg: colors.blueSoft, fg: colors.blue, icon: "swap-horizontal" };
  }
  return r.direction === "in"
    ? { label: `Masuk ${formatRM(r.amount_sen)}`, bg: colors.greenSoft, fg: colors.green, icon: "arrow-down-circle" }
    : { label: `Keluar ${formatRM(r.amount_sen)}`, bg: colors.outSoft, fg: colors.out, icon: "arrow-up-circle" };
};

const RawItem = ({ item }: { item: RawNotificationRow }) => {
  const result = rawResult(item);
  return (
    <Pressable
      style={styles.raw}
      onLongPress={() => void Share.share({ message: `App: ${item.app_name}\nTitle: ${item.title}\nText: ${item.text}` })}
    >
      <View style={styles.rawHeader}>
        {item.source ? <SourceBadge source={item.source} size={22} /> : null}
        <Txt variant="caption" color={colors.muted}>
          {item.app_name} · {formatDateTime(item.posted_at)}
        </Txt>
      </View>
      <Txt variant="strong">{item.title}</Txt>
      <Txt variant="body" color={colors.ink}>
        {item.text}
      </Txt>
      <Pill icon={result.icon} label={result.label} bg={result.bg} fg={result.fg} />
    </Pressable>
  );
};

export const TransactionsScreen = () => {
  const insets = useSafeAreaInsets();
  const { transactions, raw, refreshing, refresh } = useLedger();
  const [view, setView] = useState<View_>("transaksi");
  const [filter, setFilter] = useState<Filter>("semua");

  const sections = useMemo(
    () => groupByDay(filter === "semua" ? transactions : transactions.filter((t) => t.source === filter)),
    [transactions, filter],
  );
  const refreshControl = <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />;

  return (
    <View style={styles.screen}>
      <ScreenBackground height={260} />
      <View style={[styles.header, { paddingTop: insets.top + space.lg }]}>
        <Txt variant="title" color={colors.white}>
          Transaksi
        </Txt>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: "transaksi", label: "Transaksi", icon: "list" },
            { value: "notifikasi", label: "Notifikasi", icon: "notifications" },
          ]}
        />
      </View>

      {view === "transaksi" ? (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          refreshControl={refreshControl}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              <Chip label="Semua" active={filter === "semua"} onPress={() => setFilter("semua")} />
              {SOURCES.map((s) => (
                <Chip key={s} label={sourceStyle[s].label} active={filter === s} onPress={() => setFilter(s)} />
              ))}
            </ScrollView>
          }
          renderSectionHeader={({ section }) => (
            <Txt variant="label" color={colors.muted} style={styles.dayHeader}>
              {section.title}
            </Txt>
          )}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <TransactionItem item={item} />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <IconCircle name="receipt-outline" />
              <Txt variant="label" color={colors.muted}>
                Belum ada transaksi
              </Txt>
            </View>
          }
        />
      ) : (
        <SectionList
          sections={[{ title: "raw", data: raw }]}
          keyExtractor={(item) => String(item.id)}
          refreshControl={refreshControl}
          contentContainerStyle={styles.list}
          renderSectionHeader={() => (
            <Txt variant="caption" color={colors.muted} style={styles.dayHeader}>
              Tekan lama untuk kongsi
            </Txt>
          )}
          renderItem={({ item }) => <RawItem item={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <IconCircle name="notifications-outline" />
              <Txt variant="label" color={colors.muted}>
                Belum ada notifikasi bank
              </Txt>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.md },
  list: { padding: space.lg, paddingBottom: TAB_BAR_SPACE },
  filters: { gap: space.sm, paddingBottom: space.sm },
  dayHeader: { marginTop: space.md, marginBottom: space.sm },
  itemCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    marginBottom: space.sm,
    ...shadow,
    shadowOpacity: 0.05,
  },
  raw: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: 6,
    marginBottom: space.sm,
    ...shadow,
    shadowOpacity: 0.05,
  },
  rawHeader: { flexDirection: "row", alignItems: "center", gap: space.sm },
  empty: { alignItems: "center", gap: space.sm, marginTop: space.xxl },
});
