import { useSQLiteContext } from "expo-sqlite";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import {
  addManualGoalEntry,
  deleteGoal,
  deleteSubscription,
  getAccountSummaries,
  getBalances,
  getGoals,
  getMonthSummary,
  getRawNotifications,
  getSetting,
  getSubscriptions,
  getTransactions,
  insertGoal,
  insertSubscription,
  setBalance,
  setSetting,
  updateGoal,
  updateSubscription,
  type AccountBalance,
  type AccountSummary,
  type GoalDraft,
  type GoalRow,
  type MonthSummary,
  type RawNotificationRow,
  type SubscriptionDraft,
  type SubscriptionRow,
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
import { ensureReminderPermission, rescheduleRenewalReminders } from "../lib/reminders";
import { isPermissionGranted, onNotification } from "../modules/notification-listener/src";

type Ledger = {
  summary: MonthSummary;
  accounts: AccountSummary[];
  balances: AccountBalance[];
  transactions: TransactionRow[];
  raw: RawNotificationRow[];
  goals: GoalRow[];
  subscriptions: SubscriptionRow[];
  /** USD→MYR rate and bank fee % used for subscription costs (from the calculator). */
  fx: { rate: number; feePercent: number };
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
  saveSubscription: (draft: SubscriptionDraft, id?: number) => Promise<void>;
  removeSubscription: (id: number) => Promise<void>;
};

const DEFAULT_RATE = 4.5;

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
  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[]>([]);
  const [fx, setFx] = useState({ rate: DEFAULT_RATE, feePercent: 1 });
  const [ownerName, setOwnerName] = useState("");
  const [hasPermission, setHasPermission] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);

  const load = useCallback(async () => {
    const [s, a, b, t, r, g, name, subs, rate, fee] = await Promise.all([
      getMonthSummary(db),
      getAccountSummaries(db),
      getBalances(db),
      getTransactions(db),
      getRawNotifications(db),
      getGoals(db),
      getSetting(db, "owner_name"),
      getSubscriptions(db),
      getSetting(db, "fx_rate"),
      getSetting(db, "fx_fee_percent"),
    ]);
    const nextFx = { rate: rate ? Number(rate) : DEFAULT_RATE, feePercent: fee ? Number(fee) : 1 };
    setSubscriptions(subs);
    setFx(nextFx);
    void rescheduleRenewalReminders(subs, nextFx.rate, nextFx.feePercent).catch(() => undefined);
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

  const saveSubscription = useCallback(
    async (draft: SubscriptionDraft, id?: number) => {
      if (id === undefined) await insertSubscription(db, draft);
      else await updateSubscription(db, id, draft);
      await ensureReminderPermission().catch(() => false);
      await load();
    },
    [db, load],
  );

  const removeSubscription = useCallback(
    async (id: number) => {
      await deleteSubscription(db, id);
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
      subscriptions,
      fx,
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
      saveSubscription,
      removeSubscription,
    }),
    [
      summary,
      accounts,
      balances,
      transactions,
      raw,
      goals,
      subscriptions,
      fx,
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
      saveSubscription,
      removeSubscription,
    ],
  );

  return <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>;
};
