import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLedger } from "../components/LedgerContext";
import { ScreenBackground } from "../components/ScreenBackground";
import { SubscriptionsSection } from "../components/SubscriptionsSection";
import { TAB_BAR_SPACE } from "../components/TabBar";
import {
  Button,
  Field,
  GradientCard,
  Icon,
  IconButton,
  IconCircle,
  Pill,
  ProgressBar,
  Segmented,
  Sheet,
  Txt,
  type IconName,
} from "../components/ui";
import type { GoalDraft, GoalRow } from "../lib/db";
import { formatMonthYear, formatRMShort, parseAmountToSen } from "../lib/format";
import { goalProgress, type GoalKind, type GoalProgress } from "../lib/goals";
import { colors, GOAL_ICONS, GOAL_TILE_COLORS, gradients, radius, shadow, space } from "../lib/theme";

type FormState = {
  name: string;
  kind: GoalKind;
  icon: string;
  target: string;
  initial: string;
  months: string;
  keyword: string;
};

const emptyForm: FormState = { name: "", kind: "simpan", icon: "💍", target: "", initial: "", months: "12", keyword: "" };

const defaultIcon = (g: GoalRow) => g.icon ?? (g.kind === "hutang" ? "🚗" : "💰");

const tileColor = (id: number) => GOAL_TILE_COLORS[id % GOAL_TILE_COLORS.length] ?? GOAL_TILE_COLORS[0];

const toForm = (g: GoalRow): FormState => ({
  name: g.name,
  kind: g.kind,
  icon: defaultIcon(g),
  target: String(g.target_sen / 100),
  initial: g.initial_sen ? String(g.initial_sen / 100) : "",
  months: String(g.months),
  keyword: g.keyword ?? "",
});

const toDraft = (f: FormState): GoalDraft | string => {
  const targetSen = parseAmountToSen(f.target);
  const initialSen = f.initial.trim() === "" ? 0 : parseAmountToSen(f.initial);
  const months = Number(f.months);
  if (!f.name.trim()) return "Isi nama.";
  if (!targetSen) return "Isi jumlah sasaran (cth. 15000).";
  if (initialSen === null) return "Jumlah sedia ada tak betul.";
  if (!Number.isInteger(months) || months < 1 || months > 120) return "Tempoh 1–120 bulan.";
  return {
    name: f.name.trim(),
    kind: f.kind,
    icon: f.icon,
    targetSen,
    initialSen,
    months,
    keyword: f.keyword.trim() || null,
  };
};

const progressOf = (g: GoalRow) =>
  goalProgress({
    targetSen: g.target_sen,
    initialSen: g.initial_sen,
    entriesSen: g.entries_sen,
    months: g.months,
    createdAt: g.created_at,
  });

const Emoji = ({ value, size, bg }: { value: string; size: number; bg: string }) => (
  <View style={[styles.emojiTile, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: bg }]}>
    <Text style={{ fontSize: size * 0.55 }}>{value}</Text>
  </View>
);

const PotCard = ({ goal, onPress }: { goal: GoalRow; onPress: () => void }) => {
  const p = progressOf(goal);
  const isDebt = goal.kind === "hutang";
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pot, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      <View style={styles.potTop}>
        <Emoji value={defaultIcon(goal)} size={56} bg={tileColor(goal.id)} />
        {p.done ? <Icon name="checkmark-circle" size={22} color={colors.green} /> : null}
      </View>
      <Txt variant="strong" numberOfLines={1}>
        {goal.name}
      </Txt>
      <Txt variant="heading" color={isDebt ? colors.out : colors.blue}>
        {formatRMShort(isDebt ? p.remainingSen : p.collectedSen)}
      </Txt>
      <Txt variant="caption" color={colors.muted}>
        {isDebt ? "baki hutang" : `/ ${formatRMShort(goal.target_sen)}`}
      </Txt>
      <ProgressBar ratio={p.ratio} height={7} fill={isDebt ? colors.coral : colors.blue} track={colors.bg} />
    </Pressable>
  );
};

const Stat = ({ icon, label, value, color = colors.ink }: { icon: IconName; label: string; value: string; color?: string }) => (
  <View style={styles.stat}>
    <IconCircle name={icon} size={36} />
    <View style={{ flex: 1 }}>
      <Txt variant="caption" color={colors.muted}>
        {label}
      </Txt>
      <Txt variant="heading" color={color}>
        {value}
      </Txt>
    </View>
  </View>
);

const GoalDetail = ({ goal, p }: { goal: GoalRow; p: GoalProgress }) => {
  const isDebt = goal.kind === "hutang";
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.detailTop}>
        <Emoji value={defaultIcon(goal)} size={84} bg={tileColor(goal.id)} />
        <View style={{ flex: 1, gap: 4 }}>
          <Pill
            icon={isDebt ? "card" : "wallet"}
            label={isDebt ? "Hutang" : "Simpanan"}
            bg={isDebt ? colors.coralSoft : colors.blueSoft}
            fg={isDebt ? colors.out : colors.blue}
          />
          <Txt variant="display">{formatRMShort(p.collectedSen)}</Txt>
          <Txt variant="caption" color={colors.muted}>
            {isDebt ? "dibayar" : "disimpan"} / {formatRMShort(goal.target_sen)}
          </Txt>
        </View>
      </View>
      <ProgressBar ratio={p.ratio} fill={isDebt ? colors.coral : colors.blue} />
      {p.done ? (
        <View style={styles.done}>
          <Icon name="trophy" size={20} color={colors.blueInk} />
          <Txt variant="strong" color={colors.blueInk}>
            {isDebt ? "Hutang selesai!" : "Sasaran tercapai!"}
          </Txt>
        </View>
      ) : (
        <View style={styles.stats}>
          <Stat icon="trending-up" label="Perlu sebulan" value={formatRMShort(p.monthlyNeededSen)} color={colors.blue} />
          <Stat icon="hourglass" label={isDebt ? "Baki hutang" : "Baki lagi"} value={formatRMShort(p.remainingSen)} />
          <Stat icon="calendar" label="Tarikh sasaran" value={`${formatMonthYear(p.targetDate)} · ${p.monthsLeft} bln`} />
          {goal.keyword ? (
            <Stat icon="flash" label={`Auto: "${goal.keyword}"`} value={`${goal.auto_count} transaksi`} />
          ) : null}
        </View>
      )}
    </View>
  );
};

export const SavingsScreen = () => {
  const insets = useSafeAreaInsets();
  const { goals, saveGoal, removeGoal, addToGoal } = useLedger();
  const [editing, setEditing] = useState<{ id?: number; form: FormState } | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [section, setSection] = useState<"sasaran" | "langganan">("sasaran");
  const [amount, setAmount] = useState("");
  const selected = goals.find((g) => g.id === selectedId) ?? null;

  const savings = goals.filter((g) => g.kind === "simpan");
  const totalSaved = savings.reduce((sum, g) => sum + progressOf(g).collectedSen, 0);
  const totalTarget = savings.reduce((sum, g) => sum + g.target_sen, 0);
  const monthlyAll = goals.reduce((sum, g) => sum + progressOf(g).monthlyNeededSen, 0);

  const set = (patch: Partial<FormState>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e));

  const submitGoal = async () => {
    if (!editing) return;
    const draft = toDraft(editing.form);
    if (typeof draft === "string") {
      Alert.alert("Semak semula", draft);
      return;
    }
    await saveGoal(draft, editing.id);
    setEditing(null);
  };

  const submitAmount = async () => {
    if (!selected) return;
    const sen = parseAmountToSen(amount);
    if (!sen) {
      Alert.alert("Jumlah tak betul", "Contoh: 500");
      return;
    }
    await addToGoal(selected.id, sen);
    setAmount("");
  };

  const confirmDelete = (id: number) =>
    Alert.alert("Padam sasaran?", undefined, [
      { text: "Batal", style: "cancel" },
      {
        text: "Padam",
        style: "destructive",
        onPress: () => void removeGoal(id).then(() => setEditing(null)),
      },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <ScreenBackground height={360} />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.header}>
          <Txt variant="title" color={colors.white} style={{ flex: 1 }}>
            Simpanan
          </Txt>
          {section === "sasaran" ? <IconButton name="add" onPress={() => setEditing({ form: emptyForm })} /> : null}
        </View>

        <Segmented
          value={section}
          onChange={setSection}
          options={[
            { value: "sasaran", label: "Sasaran", icon: "flag" },
            { value: "langganan", label: "Langganan", icon: "repeat" },
          ]}
        />

        {section === "langganan" ? (
          <SubscriptionsSection />
        ) : (
        <>
        <GradientCard colors={gradients.hero} style={{ gap: space.sm }}>
          <View style={styles.row}>
            <Icon name="wallet" size={18} color={colors.yellow} />
            <Txt variant="label" color="rgba(255,255,255,0.85)">
              Jumlah disimpan
            </Txt>
          </View>
          <Txt variant="hero" color={colors.white}>
            {formatRMShort(totalSaved)}
          </Txt>
          <ProgressBar ratio={totalTarget ? totalSaved / totalTarget : 0} track="rgba(255,255,255,0.2)" fill={colors.yellow} />
          <View style={[styles.row, { justifyContent: "space-between" }]}>
            <Txt variant="caption" color="rgba(255,255,255,0.85)">
              Sasaran {formatRMShort(totalTarget)}
            </Txt>
            <View style={styles.row}>
              <Icon name="trending-up" size={14} color={colors.yellow} />
              <Txt variant="caption" color={colors.white}>
                {formatRMShort(monthlyAll)}/bulan
              </Txt>
            </View>
          </View>
        </GradientCard>

        <View style={styles.grid}>
          {goals.map((g) => (
            <PotCard key={g.id} goal={g} onPress={() => setSelectedId(g.id)} />
          ))}
          <Pressable onPress={() => setEditing({ form: emptyForm })} style={[styles.pot, styles.addPot]}>
            <IconCircle name="add" size={56} />
            <Txt variant="strong" color={colors.blue}>
              Buka sasaran
            </Txt>
          </Pressable>
        </View>
        </>
        )}
      </ScrollView>

      <Sheet visible={selected !== null} onClose={() => setSelectedId(null)} title={selected?.name ?? ""}>
        {selected ? (
          <>
            <GoalDetail goal={selected} p={progressOf(selected)} />
            <Field
              label={selected.kind === "hutang" ? "Rekod bayaran (RM)" : "Tambah duit (RM)"}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="500"
            />
            <Button icon="add-circle" label="Tambah" onPress={() => void submitAmount()} />
            <Button
              kind="secondary"
              icon="create-outline"
              label="Ubah sasaran"
              onPress={() => {
                setSelectedId(null);
                setEditing({ id: selected.id, form: toForm(selected) });
              }}
            />
          </>
        ) : null}
      </Sheet>

      <Sheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Ubah sasaran" : "Sasaran baru"}
        icon="flag"
      >
        <Segmented
          value={editing?.form.kind ?? "simpan"}
          onChange={(kind) => set({ kind })}
          options={[
            { value: "simpan", label: "Simpanan", icon: "wallet" },
            { value: "hutang", label: "Hutang", icon: "card" },
          ]}
        />
        <Txt variant="label" color={colors.muted}>
          Gambar
        </Txt>
        <View style={styles.iconGrid}>
          {GOAL_ICONS.map((icon) => {
            const active = editing?.form.icon === icon;
            return (
              <Pressable key={icon} onPress={() => set({ icon })} style={[styles.iconOption, active && styles.iconOptionActive]}>
                <Text style={{ fontSize: 26 }}>{icon}</Text>
              </Pressable>
            );
          })}
        </View>
        <Field label="Nama" value={editing?.form.name} onChangeText={(name) => set({ name })} placeholder="Kahwin" />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field
              label={editing?.form.kind === "hutang" ? "Baki hutang" : "Sasaran"}
              value={editing?.form.target}
              onChangeText={(target) => set({ target })}
              keyboardType="decimal-pad"
              placeholder="RM 15000"
            />
          </View>
          <View style={{ width: 110 }}>
            <Field
              label="Bulan"
              value={editing?.form.months}
              onChangeText={(months) => set({ months })}
              keyboardType="number-pad"
              placeholder="12"
            />
          </View>
        </View>
        <Field
          label={editing?.form.kind === "hutang" ? "Dah bayar (pilihan)" : "Dah ada (pilihan)"}
          value={editing?.form.initial}
          onChangeText={(initial) => set({ initial })}
          keyboardType="decimal-pad"
          placeholder="RM 0"
        />
        <Field
          label="Kata kunci auto (pilihan)"
          hint="Notifikasi yang ada perkataan ini dikira automatik."
          value={editing?.form.keyword}
          onChangeText={(keyword) => set({ keyword })}
          autoCapitalize="none"
          placeholder="kahwin"
        />
        <Button icon="checkmark-circle" label="Simpan" onPress={() => void submitGoal()} />
        {editing?.id !== undefined ? (
          <Button kind="danger" icon="trash-outline" label="Padam" onPress={() => confirmDelete(editing.id as number)} />
        ) : null}
      </Sheet>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: TAB_BAR_SPACE, gap: space.lg },
  header: { flexDirection: "row", alignItems: "center", paddingTop: space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space.md },
  pot: {
    width: "47.8%",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: 4,
    ...shadow,
    shadowOpacity: 0.07,
  },
  potTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: space.sm },
  addPot: {
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    minHeight: 190,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#C9D5F5",
    backgroundColor: "transparent",
    shadowOpacity: 0,
    elevation: 0,
  },
  emojiTile: { alignItems: "center", justifyContent: "center" },
  detailTop: { flexDirection: "row", alignItems: "center", gap: space.lg },
  stats: { gap: space.md, backgroundColor: colors.bg, borderRadius: radius.md, padding: space.md },
  stat: { flexDirection: "row", alignItems: "center", gap: space.md },
  done: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.md,
    padding: space.md,
  },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  iconOption: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
    borderWidth: 2,
    borderColor: "transparent",
  },
  iconOptionActive: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
});
