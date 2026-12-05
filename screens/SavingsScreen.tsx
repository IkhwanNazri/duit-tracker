import { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, ScrollView, StyleSheet, View } from "react-native";
import { useLedger } from "../components/LedgerContext";
import { Button, Card, Field, Pill, ProgressBar, Segmented, Txt } from "../components/ui";
import type { GoalDraft, GoalRow } from "../lib/db";
import { formatMonthYear, formatRMShort, parseAmountToSen } from "../lib/format";
import { goalProgress, type GoalKind } from "../lib/goals";
import { colors, radius, space } from "../lib/theme";

type FormState = { name: string; kind: GoalKind; target: string; initial: string; months: string; keyword: string };

const emptyForm: FormState = { name: "", kind: "simpan", target: "", initial: "", months: "12", keyword: "" };

const toForm = (g: GoalRow): FormState => ({
  name: g.name,
  kind: g.kind,
  target: String(g.target_sen / 100),
  initial: g.initial_sen ? String(g.initial_sen / 100) : "",
  months: String(g.months),
  keyword: g.keyword ?? "",
});

const toDraft = (f: FormState): GoalDraft | string => {
  const targetSen = parseAmountToSen(f.target);
  const initialSen = f.initial.trim() === "" ? 0 : parseAmountToSen(f.initial);
  const months = Number(f.months);
  if (!f.name.trim()) return "Isi nama sasaran.";
  if (!targetSen) return "Isi jumlah sasaran yang betul (cth. 15000).";
  if (initialSen === null) return "Jumlah sedia ada tak betul.";
  if (!Number.isInteger(months) || months < 1 || months > 120) return "Tempoh mesti 1–120 bulan.";
  return {
    name: f.name.trim(),
    kind: f.kind,
    targetSen,
    initialSen,
    months,
    keyword: f.keyword.trim() || null,
  };
};

const GoalCard = ({ goal, onEdit, onAdd }: { goal: GoalRow; onEdit: () => void; onAdd: () => void }) => {
  const p = goalProgress({
    targetSen: goal.target_sen,
    initialSen: goal.initial_sen,
    entriesSen: goal.entries_sen,
    months: goal.months,
    createdAt: goal.created_at,
  });
  const isDebt = goal.kind === "hutang";

  return (
    <Card style={styles.goal}>
      <View style={styles.spread}>
        <Txt variant="heading">{goal.name}</Txt>
        <Pill
          label={isDebt ? "Hutang" : "Simpanan"}
          bg={isDebt ? colors.outSoft : colors.navySoft}
          fg={isDebt ? colors.out : colors.navy}
        />
      </View>

      <View>
        <Txt variant="title">{formatRMShort(p.collectedSen)}</Txt>
        <Txt variant="caption" color={colors.muted}>
          {isDebt ? "dah dibayar" : "dah disimpan"} daripada {formatRMShort(goal.target_sen)}
        </Txt>
      </View>
      <ProgressBar ratio={p.ratio} />

      {p.done ? (
        <View style={styles.doneBox}>
          <Txt variant="strong" color={colors.navyDeep}>
            {isDebt ? "Hutang selesai." : "Sasaran tercapai."}
          </Txt>
        </View>
      ) : (
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Txt variant="caption" color={colors.muted}>
              Perlu sebulan
            </Txt>
            <Txt variant="heading" color={colors.navy}>
              {formatRMShort(p.monthlyNeededSen)}
            </Txt>
          </View>
          <View style={styles.stat}>
            <Txt variant="caption" color={colors.muted}>
              {isDebt ? "Baki hutang" : "Baki lagi"}
            </Txt>
            <Txt variant="heading">{formatRMShort(p.remainingSen)}</Txt>
          </View>
          <View style={styles.stat}>
            <Txt variant="caption" color={colors.muted}>
              Tinggal
            </Txt>
            <Txt variant="heading">{p.monthsLeft} bln</Txt>
          </View>
        </View>
      )}

      <Txt variant="caption" color={colors.muted}>
        Sasaran: {formatMonthYear(p.targetDate)}
        {goal.keyword ? ` · auto dari notifikasi "${goal.keyword}" (${goal.auto_count})` : ""}
      </Txt>

      <View style={styles.actions}>
        <Button label={isDebt ? "+ Rekod bayaran" : "+ Tambah duit"} onPress={onAdd} style={{ flex: 1 }} />
        <Button kind="secondary" label="Ubah" onPress={onEdit} />
      </View>
    </Card>
  );
};

export const SavingsScreen = () => {
  const { goals, saveGoal, removeGoal, addToGoal } = useLedger();
  const [editing, setEditing] = useState<{ id?: number; form: FormState } | null>(null);
  const [adding, setAdding] = useState<{ goal: GoalRow; amount: string } | null>(null);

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

  const submitAdd = async () => {
    if (!adding) return;
    const sen = parseAmountToSen(adding.amount);
    if (!sen) {
      Alert.alert("Semak semula", "Isi jumlah yang betul.");
      return;
    }
    await addToGoal(adding.goal.id, sen);
    setAdding(null);
  };

  const confirmDelete = (id: number) =>
    Alert.alert("Padam sasaran?", "Rekod sasaran ini akan dibuang.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Padam",
        style: "destructive",
        onPress: () => void removeGoal(id).then(() => setEditing(null)),
      },
    ]);

  const set = (patch: Partial<FormState>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e));

  return (
    <>
      <ScrollView contentContainerStyle={styles.content}>
        <Txt variant="title">Simpanan & hutang</Txt>
        <Txt variant="body" color={colors.muted}>
          Letak sasaran dan tempoh. App kira berapa perlu disimpan setiap bulan dan kemas kini sendiri bila ada transaksi
          yang padan.
        </Txt>

        {goals.map((g) => (
          <GoalCard
            key={g.id}
            goal={g}
            onEdit={() => setEditing({ id: g.id, form: toForm(g) })}
            onAdd={() => setAdding({ goal: g, amount: "" })}
          />
        ))}

        <Button label="+ Sasaran baru" kind={goals.length ? "secondary" : "primary"} onPress={() => setEditing({ form: emptyForm })} />
      </ScrollView>

      <Modal visible={editing !== null} animationType="slide" transparent onRequestClose={() => setEditing(null)}>
        <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
          <View style={styles.sheet}>
            <ScrollView contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled">
              <Txt variant="title">{editing?.id ? "Ubah sasaran" : "Sasaran baru"}</Txt>
              <Segmented
                value={editing?.form.kind ?? "simpan"}
                onChange={(kind) => set({ kind })}
                options={[
                  { value: "simpan", label: "Simpanan" },
                  { value: "hutang", label: "Hutang" },
                ]}
              />
              <Field
                label="Nama"
                value={editing?.form.name}
                onChangeText={(name) => set({ name })}
                placeholder={editing?.form.kind === "hutang" ? "Kereta Vios" : "Kahwin"}
              />
              <Field
                label={editing?.form.kind === "hutang" ? "Baki hutang (RM)" : "Sasaran (RM)"}
                value={editing?.form.target}
                onChangeText={(target) => set({ target })}
                keyboardType="decimal-pad"
                placeholder={editing?.form.kind === "hutang" ? "6000" : "15000"}
              />
              <Field
                label={editing?.form.kind === "hutang" ? "Dah bayar (RM, pilihan)" : "Dah ada (RM, pilihan)"}
                value={editing?.form.initial}
                onChangeText={(initial) => set({ initial })}
                keyboardType="decimal-pad"
                placeholder="0"
              />
              <Field
                label="Tempoh (bulan)"
                value={editing?.form.months}
                onChangeText={(months) => set({ months })}
                keyboardType="number-pad"
                placeholder="12"
              />
              <Field
                label="Kata kunci notifikasi (pilihan)"
                hint='Contoh: "kahwin" atau nama Savings Pot AEON. Transaksi yang notifikasinya ada perkataan ini ditambah automatik.'
                value={editing?.form.keyword}
                onChangeText={(keyword) => set({ keyword })}
                autoCapitalize="none"
              />
              <Button label="Simpan" onPress={() => void submitGoal()} />
              <Button kind="secondary" label="Batal" onPress={() => setEditing(null)} />
              {editing?.id !== undefined ? (
                <Button kind="danger" label="Padam sasaran" onPress={() => confirmDelete(editing.id as number)} />
              ) : null}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={adding !== null} animationType="fade" transparent onRequestClose={() => setAdding(null)}>
        <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetContent}>
              <Txt variant="title">{adding?.goal.name}</Txt>
              <Field
                label={adding?.goal.kind === "hutang" ? "Jumlah bayaran (RM)" : "Jumlah simpanan (RM)"}
                value={adding?.amount}
                onChangeText={(amount) => setAdding((a) => (a ? { ...a, amount } : a))}
                keyboardType="decimal-pad"
                autoFocus
                placeholder="500"
              />
              <Button label="Tambah" onPress={() => void submitAdd()} />
              <Button kind="secondary" label="Batal" onPress={() => setAdding(null)} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.md },
  goal: { gap: space.md },
  spread: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stats: { flexDirection: "row", backgroundColor: colors.paper, borderRadius: radius.md, padding: space.md },
  stat: { flex: 1, gap: 2 },
  doneBox: { backgroundColor: colors.yellowSoft, borderRadius: radius.md, padding: space.md },
  actions: { flexDirection: "row", gap: space.sm },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(9,28,71,0.45)" },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: "90%",
  },
  sheetContent: { padding: space.xl, gap: space.md },
});
