import { useState } from "react";
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import type { AccountBalance, AccountSummary } from "../lib/db";
import { formatRM, parseAmountToSen } from "../lib/format";
import type { Source } from "../lib/parsers";
import { colors, radius, SOURCES, sourceStyle, space } from "../lib/theme";
import { Button, Field, GradientCard, Icon, IconButton, Sheet, SourceBadge, Txt } from "./ui";

const GAP = space.md;

export const BalanceCarousel = ({
  balances,
  accounts,
  onSave,
}: {
  balances: AccountBalance[];
  accounts: AccountSummary[];
  onSave: (source: Source, amountSen: number) => Promise<void>;
}) => {
  const { width } = useWindowDimensions();
  const cardWidth = width - space.lg * 2;
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<{ source: Source; value: string } | null>(null);

  const save = async () => {
    if (!editing) return;
    const sen = parseAmountToSen(editing.value);
    if (sen === null) {
      Alert.alert("Jumlah tak betul", "Contoh: 1250.50");
      return;
    }
    await onSave(editing.source, sen);
    setEditing(null);
  };

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: GAP }}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (cardWidth + GAP)))}
      >
        {SOURCES.map((source) => {
          const style = sourceStyle[source];
          const balance = balances.find((b) => b.source === source)?.balanceSen ?? null;
          const month = accounts.find((a) => a.source === source);
          return (
            <GradientCard key={source} colors={style.gradient} style={{ width: cardWidth, gap: space.md }}>
              <View style={styles.row}>
                <SourceBadge source={source} size={34} />
                <Txt variant="heading" color={colors.white} style={{ flex: 1 }}>
                  {style.label}
                </Txt>
                <IconButton
                  name="pencil"
                  size={38}
                  onPress={() => setEditing({ source, value: balance !== null ? (balance / 100).toFixed(2) : "" })}
                />
              </View>

              <View>
                <Txt variant="caption" color="rgba(255,255,255,0.75)">
                  Baki semasa
                </Txt>
                {balance !== null ? (
                  <Txt variant="hero" color={colors.white}>
                    {formatRM(balance)}
                  </Txt>
                ) : (
                  <Button
                    kind="light"
                    icon="add-circle"
                    label="Set baki"
                    onPress={() => setEditing({ source, value: "" })}
                    style={{ alignSelf: "flex-start", marginTop: space.sm }}
                  />
                )}
              </View>

              <View style={styles.monthRow}>
                <View style={styles.monthCell}>
                  <Icon name="arrow-down-circle" size={20} color={colors.yellow} />
                  <Txt variant="number" color={colors.white}>
                    {formatRM(month?.inSen ?? 0)}
                  </Txt>
                </View>
                <View style={styles.monthCell}>
                  <Icon name="arrow-up-circle" size={20} color="#FFB3BA" />
                  <Txt variant="number" color={colors.white}>
                    {formatRM(month?.outSen ?? 0)}
                  </Txt>
                </View>
              </View>
            </GradientCard>
          );
        })}
      </ScrollView>

      <View style={styles.dots}>
        {SOURCES.map((s, i) => (
          <View key={s} style={[styles.dot, i === page && styles.dotActive]} />
        ))}
      </View>

      <Sheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Baki ${sourceStyle[editing.source].label}` : ""}
        icon="wallet"
      >
        <Field
          label="Baki sekarang (RM)"
          hint="Lepas ini baki dikemas kini sendiri dari notifikasi."
          value={editing?.value}
          onChangeText={(value) => setEditing((e) => (e ? { ...e, value } : e))}
          keyboardType="decimal-pad"
          autoFocus
          placeholder="0.00"
        />
        <Button icon="checkmark-circle" label="Simpan baki" onPress={() => void save()} />
      </Sheet>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  monthRow: {
    flexDirection: "row",
    gap: space.md,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: radius.md,
    padding: space.md,
  },
  monthCell: { flex: 1, flexDirection: "row", alignItems: "center", gap: space.sm },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: space.md },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#C9D5F5" },
  dotActive: { width: 22, backgroundColor: colors.blue },
});
