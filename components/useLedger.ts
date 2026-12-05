import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import {
  getMonthSummary,
  getRawNotifications,
  getRecentTransactions,
  type MonthSummary,
  type RawNotificationRow,
  type TransactionRow,
} from "../lib/db";
import { ingestQueuedNotifications, reparseUnmatched } from "../lib/ingest";
import { isPermissionGranted, onNotification } from "../modules/notification-listener/src";

type Ledger = {
  summary: MonthSummary;
  transactions: TransactionRow[];
  raw: RawNotificationRow[];
  hasPermission: boolean;
  refreshing: boolean;
  refresh: () => Promise<void>;
  reparse: () => Promise<number>;
};

/** Pulls queued notifications into SQLite and keeps screen data fresh. */
export const useLedger = (): Ledger => {
  const db = useSQLiteContext();
  const [summary, setSummary] = useState<MonthSummary>({ inSen: 0, outSen: 0 });
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [raw, setRaw] = useState<RawNotificationRow[]>([]);
  const [hasPermission, setHasPermission] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [nextSummary, nextTransactions, nextRaw] = await Promise.all([
      getMonthSummary(db),
      getRecentTransactions(db),
      getRawNotifications(db),
    ]);
    setSummary(nextSummary);
    setTransactions(nextTransactions);
    setRaw(nextRaw);
  }, [db]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setHasPermission(isPermissionGranted());
      await ingestQueuedNotifications(db);
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [db, load]);

  const reparse = useCallback(async () => {
    const matched = await reparseUnmatched(db);
    await load();
    return matched;
  }, [db, load]);

  useEffect(() => {
    void refresh();
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    const notification = onNotification(() => void refresh());
    return () => {
      appState.remove();
      notification.remove();
    };
  }, [refresh]);

  return { summary, transactions, raw, hasPermission, refreshing, refresh, reparse };
};
