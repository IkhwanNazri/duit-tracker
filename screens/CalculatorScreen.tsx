import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenBackground } from "../components/ScreenBackground";
import { TAB_BAR_SPACE } from "../components/TabBar";
import { Button, Card, Chip, Field, GradientCard, Icon, IconCircle, Txt } from "../components/ui";
import { getSetting, setSetting } from "../lib/db";
import { formatDateTime, formatRM } from "../lib/format";
import { fetchUsdMyr, usdToSen } from "../lib/fx";
import { colors, fonts, gradients, radius, space } from "../lib/theme";

const QUICK_USD = [20, 100, 200];
const FEES = [0, 1, 2];

const parseNumber = (value: string): number | null => {
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export const CalculatorScreen = () => {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [usd, setUsd] = useState("20");
  const [rate, setRate] = useState("");
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [fee, setFee] = useState("1");
  const [status, setStatus] = useState<"idle" | "loading" | "offline">("idle");

  const refreshRate = useCallback(async () => {
    setStatus("loading");
    try {
      const fx = await fetchUsdMyr();
      setRate(fx.rate.toFixed(4));
      setUpdatedAt(fx.updatedAt);
      await setSetting(db, "fx_rate", String(fx.rate));
      await setSetting(db, "fx_updated_at", String(fx.updatedAt));
      setStatus("idle");
    } catch {
      setStatus("offline");
    }
  }, [db]);

  useEffect(() => {
    void (async () => {
      const [storedRate, storedAt, storedFee] = await Promise.all([
        getSetting(db, "fx_rate"),
        getSetting(db, "fx_updated_at"),
        getSetting(db, "fx_fee_percent"),
      ]);
      if (storedRate) setRate(Number(storedRate).toFixed(4));
      if (storedAt) setUpdatedAt(Number(storedAt));
      if (storedFee) setFee(storedFee);
      await refreshRate();
    })();
  }, [db, refreshRate]);

  const changeFee = (value: string) => {
    setFee(value);
    void setSetting(db, "fx_fee_percent", value);
  };

  const usdValue = parseNumber(usd);
  const rateValue = parseNumber(rate);
  const feeValue = parseNumber(fee) ?? 0;
  const ready = usdValue !== null && rateValue !== null && rateValue > 0;
  const totalSen = ready ? usdToSen(usdValue, rateValue, feeValue) : 0;
  const feeSen = ready ? totalSen - usdToSen(usdValue, rateValue, 0) : 0;

  return (
    <View style={{ flex: 1 }}>
    <ScreenBackground height={360} />
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg }]} keyboardShouldPersistTaps="handled">
      <View style={styles.titleRow}>
        <Txt variant="title" color={colors.white} style={{ flex: 1 }}>
          USD → RM
        </Txt>
        <Icon name="globe-outline" size={26} color={colors.white} />
      </View>

      <GradientCard colors={gradients.hero} style={{ gap: space.md }}>
        <Txt variant="label" color="rgba(255,255,255,0.8)">
          Harga (USD)
        </Txt>
        <View style={styles.usdRow}>
          <Txt variant="display" color={colors.yellow}>
            $
          </Txt>
          <TextInput
            value={usd}
            onChangeText={setUsd}
            keyboardType="decimal-pad"
            style={styles.usdInput}
            placeholder="0"
            placeholderTextColor="rgba(255,255,255,0.5)"
            selectionColor={colors.yellow}
          />
        </View>
        <View style={styles.quick}>
          {QUICK_USD.map((q) => (
            <Chip key={q} label={`$${q}`} active={usd === String(q)} onPress={() => setUsd(String(q))} />
          ))}
        </View>

        <View style={styles.resultBox}>
          <View style={styles.titleRow}>
            <Icon name="cash-outline" size={16} color={colors.blueInk} />
            <Txt variant="caption" color={colors.blueInk}>
              Anggaran ditolak
            </Txt>
          </View>
          <Txt variant="display" color={colors.navyDeep}>
            {ready ? formatRM(totalSen) : "—"}
          </Txt>
          {ready && feeValue > 0 ? (
            <Txt variant="caption" color={colors.navy}>
              Termasuk caj {feeValue}% ≈ {formatRM(feeSen)}
            </Txt>
          ) : null}
        </View>
      </GradientCard>

      <Card style={{ gap: space.md }}>
        <View style={styles.titleRow}>
          <IconCircle name="stats-chart" size={36} />
          <Txt variant="heading">Kadar & caj</Txt>
        </View>
        <Field
          label="Kadar 1 USD = RM"
          value={rate}
          onChangeText={setRate}
          keyboardType="decimal-pad"
          hint={
            status === "loading"
              ? "Mengambil kadar…"
              : status === "offline"
                ? "Offline — guna kadar tersimpan"
                : updatedAt
                  ? `Kadar pasaran · ${formatDateTime(updatedAt)}`
                  : "Isi kadar sendiri"
          }
        />
        <Button kind="secondary" icon="refresh" label="Kadar terkini" onPress={() => void refreshRate()} />

        <Txt variant="label" color={colors.muted}>
          Caj kad luar negara
        </Txt>
        <View style={styles.quick}>
          {FEES.map((f) => (
            <Chip key={f} label={`${f}%`} active={fee === String(f)} onPress={() => changeFee(String(f))} />
          ))}
        </View>
        <Txt variant="caption" color={colors.faint}>
          Kad debit AEON ~1%
        </Txt>
      </Card>
    </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: TAB_BAR_SPACE, gap: space.lg },
  titleRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  usdRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  usdInput: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 44,
    color: colors.white,
    padding: 0,
  },
  quick: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  resultBox: { backgroundColor: colors.yellow, borderRadius: radius.md, padding: space.lg, gap: 2, marginTop: space.sm },
});
