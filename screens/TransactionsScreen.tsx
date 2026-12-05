import { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, SectionList, Share, StyleSheet, View } from "react-native";
import { useLedger } from "../components/LedgerContext";
import { TransactionItem } from "../components/TransactionItem";
import { Chip, Pill, Segmented, SourceBadge, Txt } from "../components/ui";
import type { RawNotificationRow, TransactionRow } from "../lib/db";
import { formatDateTime, formatDayLabel, formatRM } from "../lib/format";
import type { Source } from "../lib/parsers";
import { colors, radius, SOURCES, sourceStyle, space } from "../lib/theme";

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

const rawResult = (r: RawNotificationRow) => {
  if (r.direction === null || r.amount_sen === null) {
    return { label: "Bukan transaksi / belum dikenali", bg: colors.navySoft, fg: colors.muted };
  }
  const account = r.source ? sourceStyle[r.source].label : "";
  if (r.is_internal) {
    return { label: `Pindahan sendiri ${formatRM(r.amount_sen)} · ${account}`, bg: colors.navySoft, fg: colors.navy };
  }
  return r.direction === "in"
    ? { label: `↓ Masuk ${formatRM(r.amount_sen)} ke ${account}`, bg: colors.inSoft, fg: colors.in }
    : { label: `↑ Keluar ${formatRM(r.amount_sen)} dari ${account}`, bg: colors.outSoft, fg: colors.out };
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
      <Pill label={result.label} bg={result.bg} fg={result.fg} />
    </Pressable>
  );
};

export const TransactionsScreen = () => {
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
      <View style={styles.header}>
        <Txt variant="title">Transaksi</Txt>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: "transaksi", label: "Transaksi" },
            { value: "notifikasi", label: "Notifikasi bank" },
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
            <Txt variant="body" color={colors.muted} style={styles.empty}>
              Belum ada transaksi.
            </Txt>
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
              Notifikasi bank yang ditangkap. Tekan lama untuk kongsi teks (hantar kepada Claude jika belum dikenali).
            </Txt>
          )}
          renderItem={({ item }) => <RawItem item={item} />}
          ListEmptyComponent={
            <Txt variant="body" color={colors.muted} style={styles.empty}>
              Belum ada notifikasi bank.
            </Txt>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.md },
  list: { padding: space.lg, paddingBottom: space.xxl },
  filters: { gap: space.sm, paddingBottom: space.sm },
  dayHeader: { marginTop: space.md, marginBottom: space.sm },
  itemCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  raw: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    gap: 6,
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  rawHeader: { flexDirection: "row", alignItems: "center", gap: space.sm },
  empty: { textAlign: "center", marginTop: space.xxl },
});
