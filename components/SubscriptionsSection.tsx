import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import type { SubscriptionDraft, SubscriptionRow } from "../lib/db";
import { formatRM, MONTHS } from "../lib/format";
import type { Source } from "../lib/parsers";
import {
  daysUntil,
  formatDateInput,
  monthlySen,
  nextRenewal,
  parseDate,
  paymentSen,
  type Currency,
  type Cycle,
} from "../lib/subscriptions";
import { colors, gradients, radius, shadow, SOURCES, sourceStyle, space } from "../lib/theme";
import { useLedger } from "./LedgerContext";
import { Button, Chip, Field, GradientCard, Icon, IconCircle, Pill, Segmented, Sheet, Txt } from "./ui";

const SUB_ICONS = ["🤖", "✨", "🧠", "🎬", "🎵", "📺", "☁️", "🎮", "📶", "📰", "🏋️", "💡"] as const;

type Form = {
  name: string;
  icon: string;
  amount: string;
  currency: Currency;
  cycle: Cycle;
  date: string;
  source: Source | null;
};

const emptyForm = (): Form => ({
  name: "",
  icon: "🤖",
  amount: "",
  currency: "USD",
  cycle: "monthly",
  date: formatDateInput(Date.now()),
  source: "aeon",
});

const toForm = (s: SubscriptionRow): Form => ({
  name: s.name,
  icon: s.icon,
  amount: (s.amount_minor / 100).toFixed(2),
  currency: s.currency,
  cycle: s.cycle,
  date: formatDateInput(nextRenewal({ anchorDate: s.anchor_date, cycle: s.cycle }).getTime()),
  source: s.source,
});

const toDraft = (f: Form): SubscriptionDraft | string => {
  const amount = Number(f.amount.replace(/,/g, ""));
  const anchorDate = parseDate(f.date);
  if (!f.name.trim()) return "Isi nama.";
  if (!Number.isFinite(amount) || amount <= 0) return "Isi harga (cth. 20).";
  if (anchorDate === null) return "Tarikh mesti HH/BB/TTTT (cth. 15/12/2026).";
  return {
    name: f.name.trim(),
    icon: f.icon,
    amountMinor: Math.round(amount * 100),
    currency: f.currency,
    cycle: f.cycle,
    anchorDate,
    source: f.source,
  };
};

const priceLabel = (s: Pick<SubscriptionRow, "amount_minor" | "currency" | "cycle">) =>
  `${s.currency === "USD" ? `$${(s.amount_minor / 100).toFixed(2)}` : formatRM(s.amount_minor)} / ${
    s.cycle === "monthly" ? "bulan" : "tahun"
  }`;

export const SubscriptionsSection = () => {
  const { subscriptions, fx, saveSubscription, removeSubscription } = useLedger();
  const [editing, setEditing] = useState<{ id?: number; form: Form } | null>(null);

  const items = subscriptions
    .map((s) => {
      const due = nextRenewal({ anchorDate: s.anchor_date, cycle: s.cycle });
      return { s, due, days: daysUntil(due) };
    })
    .sort((a, b) => a.due.getTime() - b.due.getTime());

  const totalMonthly = subscriptions.reduce(
    (sum, s) =>
      sum +
      monthlySen(
        { amountMinor: s.amount_minor, currency: s.currency, cycle: s.cycle, anchorDate: s.anchor_date },
        fx.rate,
        fx.feePercent,
      ),
    0,
  );
  const next = items[0];

  const set = (patch: Partial<Form>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e));

  const submit = async () => {
    if (!editing) return;
    const draft = toDraft(editing.form);
    if (typeof draft === "string") {
      Alert.alert("Semak semula", draft);
      return;
    }
    await saveSubscription(draft, editing.id);
    setEditing(null);
  };

  const confirmDelete = (id: number) =>
    Alert.alert("Padam langganan?", undefined, [
      { text: "Batal", style: "cancel" },
      { text: "Padam", style: "destructive", onPress: () => void removeSubscription(id).then(() => setEditing(null)) },
    ]);

  return (
    <>
      <GradientCard colors={gradients.action} style={{ gap: space.sm }}>
        <View style={styles.row}>
          <Icon name="repeat" size={18} color={colors.yellow} />
          <Txt variant="label" color="rgba(255,255,255,0.85)">
            Langganan sebulan
          </Txt>
        </View>
        <Txt variant="hero" color={colors.white}>
          {formatRM(totalMonthly)}
        </Txt>
        {next ? (
          <View style={styles.nextPill}>
            <Icon name="alarm" size={15} color={colors.blueInk} />
            <Txt variant="label" color={colors.blueInk}>
              {next.s.name} · {next.days === 0 ? "hari ini" : `${next.days} hari lagi`}
            </Txt>
          </View>
        ) : null}
      </GradientCard>

      <View style={{ gap: space.md }}>
        {items.map(({ s, due, days }) => {
          const soon = days <= 3;
          return (
            <Pressable
              key={s.id}
              onPress={() => setEditing({ id: s.id, form: toForm(s) })}
              style={({ pressed }) => [styles.item, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
            >
              <View style={styles.emoji}>
                <Text style={{ fontSize: 28 }}>{s.icon}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="strong" numberOfLines={1}>
                  {s.name}
                </Txt>
                <Txt variant="caption" color={colors.muted}>
                  {priceLabel(s)}
                  {s.source ? ` · ${sourceStyle[s.source].label}` : ""}
                </Txt>
                <Pill
                  icon="calendar"
                  label={`${due.getDate()} ${MONTHS[due.getMonth()]} · ${days === 0 ? "hari ini" : `${days} hari`}`}
                  bg={soon ? colors.coralSoft : colors.blueSoft}
                  fg={soon ? colors.out : colors.blue}
                />
              </View>
              <Txt variant="number" color={colors.ink}>
                {formatRM(paymentSen({ amountMinor: s.amount_minor, currency: s.currency }, fx.rate, fx.feePercent))}
              </Txt>
            </Pressable>
          );
        })}

        <Pressable onPress={() => setEditing({ form: emptyForm() })} style={styles.add}>
          <IconCircle name="add" size={44} />
          <Txt variant="strong" color={colors.blue}>
            Tambah langganan
          </Txt>
        </Pressable>
      </View>

      <Sheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Ubah langganan" : "Langganan baru"}
        icon="repeat"
      >
        <View style={styles.iconGrid}>
          {SUB_ICONS.map((icon) => (
            <Pressable
              key={icon}
              onPress={() => set({ icon })}
              style={[styles.iconOption, editing?.form.icon === icon && styles.iconOptionActive]}
            >
              <Text style={{ fontSize: 24 }}>{icon}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Nama" value={editing?.form.name} onChangeText={(name) => set({ name })} placeholder="Claude Pro" />
        <Segmented
          value={editing?.form.currency ?? "USD"}
          onChange={(currency) => set({ currency })}
          options={[
            { value: "USD", label: "USD $", icon: "globe-outline" },
            { value: "MYR", label: "RM", icon: "cash-outline" },
          ]}
        />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field
              label="Harga"
              value={editing?.form.amount}
              onChangeText={(amount) => set({ amount })}
              keyboardType="decimal-pad"
              placeholder="20"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Field
              label="Bayar seterusnya"
              value={editing?.form.date}
              onChangeText={(date) => set({ date })}
              placeholder="15/12/2026"
            />
          </View>
        </View>
        <Segmented
          value={editing?.form.cycle ?? "monthly"}
          onChange={(cycle) => set({ cycle })}
          options={[
            { value: "monthly", label: "Bulanan", icon: "calendar-outline" },
            { value: "yearly", label: "Tahunan", icon: "calendar-number-outline" },
          ]}
        />
        <Txt variant="label" color={colors.muted}>
          Bayar guna
        </Txt>
        <View style={styles.chips}>
          {SOURCES.map((s) => (
            <Chip key={s} label={sourceStyle[s].label} active={editing?.form.source === s} onPress={() => set({ source: s })} />
          ))}
        </View>
        <View style={styles.reminder}>
          <Icon name="notifications" size={16} color={colors.blue} />
          <Txt variant="caption" color={colors.muted}>
            Peringatan sehari sebelum & pada hari renew
          </Txt>
        </View>
        <Button icon="checkmark-circle" label="Simpan" onPress={() => void submit()} />
        {editing?.id !== undefined ? (
          <Button kind="danger" icon="trash-outline" label="Padam" onPress={() => confirmDelete(editing.id as number)} />
        ) : null}
      </Sheet>
    </>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  nextPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: colors.yellow,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    ...shadow,
    shadowOpacity: 0.07,
  },
  emoji: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  add: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.md,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#C9D5F5",
  },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
    borderWidth: 2,
    borderColor: "transparent",
  },
  iconOptionActive: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  reminder: { flexDirection: "row", alignItems: "center", gap: space.sm },
});
