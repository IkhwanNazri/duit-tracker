import { useSQLiteContext } from "expo-sqlite";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import {
  addManualGoalEntry,
  deleteGoal,
  getAccountSummaries,
  getBalances,
  getGoals,
  getMonthSummary,
  getRawNotifications,
  getSetting,
  getTransactions,
  insertGoal,
  setBalance,
  setSetting,
  updateGoal,
  type AccountBalance,
  type AccountSummary,
  type GoalDraft,
  type GoalRow,
  type MonthSummary,
  type RawNotificationRow,
  type TransactionRow,
} from "../lib/db";
import {
  ingestQueuedNotifications,
  rebuildIfParsersChanged,
  rebuildTransactions,
  recomputeInternalTransfers,
  relinkGoal,
} from "../lib/ingest";
import type { Source } from "../lib/parsers";
import { isPermissionGranted, onNotification } from "../modules/notification-listener/src";

type Ledger = {
  summary: MonthSummary;
  accounts: AccountSummary[];
  balances: AccountBalance[];
  transactions: TransactionRow[];
  raw: RawNotificationRow[];
  goals: GoalRow[];
  ownerName: string;
  hasPermission: boolean;
  refreshing: boolean;
  refresh: () => Promise<void>;
  saveOwnerName: (name: string) => Promise<void>;
  saveGoal: (draft: GoalDraft, id?: number) => Promise<void>;
  removeGoal: (id: number) => Promise<void>;
  addToGoal: (id: number, amountSen: number) => Promise<void>;
  reprocessAll: () => Promise<void>;
  saveBalance: (source: Source, amountSen: number) => Promise<void>;
};

const LedgerContext = createContext<Ledger | null>(null);

export const useLedger = (): Ledger => {
  const ledger = useContext(LedgerContext);
  if (!ledger) throw new Error("useLedger must be used inside LedgerProvider");
  return ledger;
};

export const LedgerProvider = ({ children }: { children: ReactNode }) => {
  const db = useSQLiteContext();
  const [summary, setSummary] = useState<MonthSummary>({ inSen: 0, outSen: 0, internalCount: 0 });
  const [accounts, setAccounts] = useState<AccountSummary[]>([]);
  const [balances, setBalances] = useState<AccountBalance[]>([]);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [raw, setRaw] = useState<RawNotificationRow[]>([]);
  const [goals, setGoals] = useState<GoalRow[]>([]);
  const [ownerName, setOwnerName] = useState("");
  const [hasPermission, setHasPermission] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);

  const load = useCallback(async () => {
    const [s, a, b, t, r, g, name] = await Promise.all([
      getMonthSummary(db),
      getAccountSummaries(db),
      getBalances(db),
      getTransactions(db),
      getRawNotifications(db),
      getGoals(db),
      getSetting(db, "owner_name"),
    ]);
    setSummary(s);
    setAccounts(a);
    setBalances(b);
    setTransactions(t);
    setRaw(r);
    setGoals(g);
    setOwnerName(name ?? "");
  }, [db]);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    try {
      setHasPermission(isPermissionGranted());
      await rebuildIfParsersChanged(db);
      await ingestQueuedNotifications(db);
      await load();
    } finally {
      busy.current = false;
      setRefreshing(false);
    }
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

  const saveOwnerName = useCallback(
    async (name: string) => {
      await setSetting(db, "owner_name", name.trim());
      await recomputeInternalTransfers(db);
      await load();
    },
    [db, load],
  );

  const saveGoal = useCallback(
    async (draft: GoalDraft, id?: number) => {
      const goalId = id ?? (await insertGoal(db, draft));
      if (id !== undefined) await updateGoal(db, id, draft);
      await relinkGoal(db, goalId);
      await load();
    },
    [db, load],
  );

  const removeGoal = useCallback(
    async (id: number) => {
      await deleteGoal(db, id);
      await load();
    },
    [db, load],
  );

  const addToGoal = useCallback(
    async (id: number, amountSen: number) => {
      await addManualGoalEntry(db, id, amountSen);
      await load();
    },
    [db, load],
  );

  const reprocessAll = useCallback(async () => {
    await rebuildTransactions(db);
    await load();
  }, [db, load]);

  const saveBalance = useCallback(
    async (source: Source, amountSen: number) => {
      await setBalance(db, source, amountSen);
      await load();
    },
    [db, load],
  );

  const value = useMemo<Ledger>(
    () => ({
      summary,
      accounts,
      balances,
      transactions,
      raw,
      goals,
      ownerName,
      hasPermission,
      refreshing,
      refresh,
      saveOwnerName,
      saveGoal,
      removeGoal,
      addToGoal,
      reprocessAll,
      saveBalance,
    }),
    [summary, accounts, balances, transactions, raw, goals, ownerName, hasPermission, refreshing, refresh, saveOwnerName, saveGoal, removeGoal, addToGoal, reprocessAll, saveBalance],
  );

  return <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>;
};
