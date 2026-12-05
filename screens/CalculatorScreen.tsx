import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Button, Card, Chip, Field, Txt } from "../components/ui";
import { getSetting, setSetting } from "../lib/db";
import { formatDateTime, formatRM } from "../lib/format";
import { fetchUsdMyr, usdToSen } from "../lib/fx";
import { colors, fonts, radius, space } from "../lib/theme";

const QUICK_USD = [20, 100, 200];
const FEES = [0, 1, 2];

const parseNumber = (value: string): number | null => {
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export const CalculatorScreen = () => {
  const db = useSQLiteContext();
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
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Txt variant="title">USD → RM</Txt>
      <Txt variant="body" color={colors.muted}>
        Kira kos langganan (Claude, ChatGPT dan lain-lain) dalam ringgit, termasuk caj kad luar negara.
      </Txt>

      <View style={styles.converter}>
        <Txt variant="label" color="#B8C4E0">
          Harga dalam USD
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
            placeholderTextColor="#5C6E99"
            selectionColor={colors.yellow}
          />
        </View>
        <View style={styles.quick}>
          {QUICK_USD.map((q) => (
            <Chip key={q} label={`$${q}`} active={usd === String(q)} onPress={() => setUsd(String(q))} />
          ))}
        </View>

        <View style={styles.resultBox}>
          <Txt variant="caption" color={colors.navy}>
            Anggaran ditolak dari akaun
          </Txt>
          <Txt variant="display" color={colors.navyDeep}>
            {ready ? formatRM(totalSen) : "—"}
          </Txt>
          {ready && feeValue > 0 ? (
            <Txt variant="caption" color={colors.navy}>
              Termasuk caj {feeValue}% ≈ {formatRM(feeSen)}
            </Txt>
          ) : null}
        </View>
      </View>

      <Card style={{ gap: space.md }}>
        <Field
          label="Kadar 1 USD = RM"
          value={rate}
          onChangeText={setRate}
          keyboardType="decimal-pad"
          hint={
            status === "loading"
              ? "Mengambil kadar terkini…"
              : status === "offline"
                ? "Tak dapat kadar terkini (offline). Guna kadar simpanan atau isi sendiri."
                : updatedAt
                  ? `Kadar pasaran, dikemas kini ${formatDateTime(updatedAt)}. Kadar bank biasanya sedikit lain.`
                  : "Isi kadar sendiri."
          }
        />
        <Button kind="secondary" label="Ambil kadar terkini" onPress={() => void refreshRate()} />

        <Txt variant="label" color={colors.muted}>
          Caj transaksi luar negara
        </Txt>
        <View style={styles.quick}>
          {FEES.map((f) => (
            <Chip key={f} label={`${f}%`} active={fee === String(f)} onPress={() => changeFee(String(f))} />
          ))}
        </View>
        <Txt variant="caption" color={colors.faint}>
          Kad debit AEON Bank: caj luar negara sekitar 1%. Semak caj kad anda dalam app bank.
        </Txt>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl, gap: space.md },
  converter: { backgroundColor: colors.navy, borderRadius: radius.lg, padding: space.xl, gap: space.md },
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
