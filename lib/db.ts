import type { SQLiteDatabase } from "expo-sqlite";
import type { GoalKind } from "./goals";
import type { Direction, Source } from "./parsers";
import type { Currency, Cycle } from "./subscriptions";

export const DATABASE_NAME = "duit.db";
const DATABASE_VERSION = 4;

export const migrateDbIfNeeded = async (db: SQLiteDatabase): Promise<void> => {
  await db.execAsync("PRAGMA foreign_keys = ON");
  const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
  const current = row?.user_version ?? 0;
  if (current >= DATABASE_VERSION) return;

  if (current < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE raw_notifications (
        id INTEGER PRIMARY KEY NOT NULL,
        dedupe_key TEXT NOT NULL UNIQUE,
        package_name TEXT NOT NULL,
        app_name TEXT NOT NULL,
        title TEXT NOT NULL,
        text TEXT NOT NULL,
        posted_at INTEGER NOT NULL,
        source TEXT
      );
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY NOT NULL,
        raw_id INTEGER UNIQUE REFERENCES raw_notifications(id),
        source TEXT NOT NULL,
        direction TEXT NOT NULL CHECK (direction IN ('in', 'out')),
        amount_sen INTEGER NOT NULL,
        counterparty TEXT,
        method TEXT NOT NULL,
        category TEXT,
        occurred_at INTEGER NOT NULL
      );
      CREATE INDEX idx_transactions_occurred_at ON transactions(occurred_at);
    `);
  }

  if (current < 2) {
    await db.execAsync(`
      ALTER TABLE transactions ADD COLUMN destination TEXT;
      ALTER TABLE transactions ADD COLUMN is_internal INTEGER NOT NULL DEFAULT 0;
      CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
      CREATE TABLE goals (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        kind TEXT NOT NULL CHECK (kind IN ('simpan', 'hutang')),
        target_sen INTEGER NOT NULL,
        initial_sen INTEGER NOT NULL DEFAULT 0,
        months INTEGER NOT NULL,
        keyword TEXT,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE goal_entries (
        id INTEGER PRIMARY KEY NOT NULL,
        goal_id INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
        amount_sen INTEGER NOT NULL,
        note TEXT,
        transaction_id INTEGER REFERENCES transactions(id) ON DELETE CASCADE,
        created_at INTEGER NOT NULL,
        UNIQUE (goal_id, transaction_id)
      );
    `);
  }

  if (current < 3) {
    await db.execAsync(`
      ALTER TABLE goals ADD COLUMN icon TEXT;
      CREATE TABLE balances (
        source TEXT PRIMARY KEY NOT NULL,
        amount_sen INTEGER NOT NULL,
        set_at INTEGER NOT NULL
      );
    `);
  }

  if (current < 4) {
    await db.execAsync(`
      CREATE TABLE subscriptions (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        amount_minor INTEGER NOT NULL,
        currency TEXT NOT NULL CHECK (currency IN ('MYR', 'USD')),
        cycle TEXT NOT NULL CHECK (cycle IN ('monthly', 'yearly')),
        anchor_date INTEGER NOT NULL,
        source TEXT,
        created_at INTEGER NOT NULL
      );
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
};

// ---------- Settings ----------

export type SettingKey = "owner_name" | "parser_version" | "fx_rate" | "fx_updated_at" | "fx_fee_percent";

export const getSetting = async (db: SQLiteDatabase, key: SettingKey): Promise<string | null> => {
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = ?", key);
  return row?.value ?? null;
};

export const setSetting = (db: SQLiteDatabase, key: SettingKey, value: string) =>
  db.runAsync(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    key,
    value,
  );

// ---------- Transactions ----------

export type TransactionRow = {
  id: number;
  source: Source;
  direction: Direction;
  amount_sen: number;
  counterparty: string | null;
  destination: string | null;
  method: string;
  category: string | null;
  is_internal: number;
  occurred_at: number;
};

export type RawNotificationRow = {
  id: number;
  app_name: string;
  title: string;
  text: string;
  posted_at: number;
  source: Source | null;
  direction: Direction | null;
  amount_sen: number | null;
  is_internal: number | null;
};

export type MonthSummary = { inSen: number; outSen: number; internalCount: number };

export type AccountSummary = { source: Source; inSen: number; outSen: number; count: number };

const monthRange = (now: Date) => ({
  start: new Date(now.getFullYear(), now.getMonth(), 1).getTime(),
  end: new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime(),
});

export const getTransactions = (db: SQLiteDatabase, limit = 300) =>
  db.getAllAsync<TransactionRow>(
    "SELECT * FROM transactions ORDER BY occurred_at DESC LIMIT ?",
    limit,
  );

export const getRawNotifications = (db: SQLiteDatabase, limit = 150) =>
  db.getAllAsync<RawNotificationRow>(
    `SELECT r.id, r.app_name, r.title, r.text, r.posted_at, r.source,
            t.direction, t.amount_sen, t.is_internal
     FROM raw_notifications r LEFT JOIN transactions t ON t.raw_id = r.id
     ORDER BY r.posted_at DESC LIMIT ?`,
    limit,
  );

/** Income and spending this month, excluding transfers between own accounts. */
export const getMonthSummary = async (db: SQLiteDatabase, now = new Date()): Promise<MonthSummary> => {
  const { start, end } = monthRange(now);
  const row = await db.getFirstAsync<{ in_sen: number | null; out_sen: number | null; internal: number | null }>(
    `SELECT
       SUM(CASE WHEN direction = 'in' AND is_internal = 0 THEN amount_sen END) AS in_sen,
       SUM(CASE WHEN direction = 'out' AND is_internal = 0 THEN amount_sen END) AS out_sen,
       SUM(is_internal) AS internal
     FROM transactions WHERE occurred_at >= ? AND occurred_at < ?`,
    start,
    end,
  );
  return { inSen: row?.in_sen ?? 0, outSen: row?.out_sen ?? 0, internalCount: row?.internal ?? 0 };
};

/** Money in/out per account this month (own transfers included: it is real movement on that account). */
export const getAccountSummaries = async (db: SQLiteDatabase, now = new Date()): Promise<AccountSummary[]> => {
  const { start, end } = monthRange(now);
  const rows = await db.getAllAsync<{ source: Source; in_sen: number | null; out_sen: number | null; count: number }>(
    `SELECT source,
       SUM(CASE WHEN direction = 'in' THEN amount_sen END) AS in_sen,
       SUM(CASE WHEN direction = 'out' THEN amount_sen END) AS out_sen,
       COUNT(*) AS count
     FROM transactions WHERE occurred_at >= ? AND occurred_at < ?
     GROUP BY source`,
    start,
    end,
  );
  return rows.map((r) => ({ source: r.source, inSen: r.in_sen ?? 0, outSen: r.out_sen ?? 0, count: r.count }));
};

// ---------- Goals ----------

export type GoalRow = {
  id: number;
  name: string;
  kind: GoalKind;
  target_sen: number;
  initial_sen: number;
  months: number;
  keyword: string | null;
  icon: string | null;
  created_at: number;
  entries_sen: number;
  auto_count: number;
};

export type GoalDraft = {
  name: string;
  kind: GoalKind;
  targetSen: number;
  initialSen: number;
  months: number;
  keyword: string | null;
  icon: string | null;
};

export const getGoals = (db: SQLiteDatabase) =>
  db.getAllAsync<GoalRow>(
    `SELECT g.*, COALESCE(SUM(e.amount_sen), 0) AS entries_sen,
            COUNT(e.transaction_id) AS auto_count
     FROM goals g LEFT JOIN goal_entries e ON e.goal_id = g.id
     GROUP BY g.id ORDER BY g.created_at`,
  );

export const insertGoal = async (db: SQLiteDatabase, d: GoalDraft): Promise<number> => {
  const result = await db.runAsync(
    `INSERT INTO goals (name, kind, target_sen, initial_sen, months, keyword, icon, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    d.name,
    d.kind,
    d.targetSen,
    d.initialSen,
    d.months,
    d.keyword,
    d.icon,
    Date.now(),
  );
  return result.lastInsertRowId;
};

export const updateGoal = (db: SQLiteDatabase, id: number, d: GoalDraft) =>
  db.runAsync(
    `UPDATE goals SET name = ?, kind = ?, target_sen = ?, initial_sen = ?, months = ?, keyword = ?, icon = ?
     WHERE id = ?`,
    d.name,
    d.kind,
    d.targetSen,
    d.initialSen,
    d.months,
    d.keyword,
    d.icon,
    id,
  );

export const deleteGoal = (db: SQLiteDatabase, id: number) => db.runAsync("DELETE FROM goals WHERE id = ?", id);

export const addManualGoalEntry = (db: SQLiteDatabase, goalId: number, amountSen: number) =>
  db.runAsync(
    "INSERT INTO goal_entries (goal_id, amount_sen, note, created_at) VALUES (?, ?, 'manual', ?)",
    goalId,
    amountSen,
    Date.now(),
  );

// ---------- Account balances ----------

export type AccountBalance = {
  source: Source;
  /** Null until the user sets a starting balance for this account. */
  balanceSen: number | null;
  setAt: number | null;
};

/**
 * Current balance per account = the balance the user entered + every transaction on that
 * account since then (own transfers included: the money really moved on that account).
 */
export const getBalances = async (db: SQLiteDatabase): Promise<AccountBalance[]> => {
  const rows = await db.getAllAsync<{ source: Source; amount_sen: number; set_at: number; net_sen: number | null }>(
    `SELECT b.source, b.amount_sen, b.set_at,
       (SELECT SUM(CASE WHEN t.direction = 'in' THEN t.amount_sen ELSE -t.amount_sen END)
        FROM transactions t WHERE t.source = b.source AND t.occurred_at > b.set_at) AS net_sen
     FROM balances b`,
  );
  return rows.map((r) => ({ source: r.source, balanceSen: r.amount_sen + (r.net_sen ?? 0), setAt: r.set_at }));
};

export const setBalance = (db: SQLiteDatabase, source: Source, amountSen: number) =>
  db.runAsync(
    `INSERT INTO balances (source, amount_sen, set_at) VALUES (?, ?, ?)
     ON CONFLICT(source) DO UPDATE SET amount_sen = excluded.amount_sen, set_at = excluded.set_at`,
    source,
    amountSen,
    Date.now(),
  );

// ---------- Subscriptions ----------

export type SubscriptionRow = {
  id: number;
  name: string;
  icon: string;
  amount_minor: number;
  currency: Currency;
  cycle: Cycle;
  anchor_date: number;
  source: Source | null;
  created_at: number;
};

export type SubscriptionDraft = {
  name: string;
  icon: string;
  amountMinor: number;
  currency: Currency;
  cycle: Cycle;
  anchorDate: number;
  source: Source | null;
};

export const getSubscriptions = (db: SQLiteDatabase) =>
  db.getAllAsync<SubscriptionRow>("SELECT * FROM subscriptions ORDER BY created_at");

export const insertSubscription = (db: SQLiteDatabase, d: SubscriptionDraft) =>
  db.runAsync(
    `INSERT INTO subscriptions (name, icon, amount_minor, currency, cycle, anchor_date, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    d.name,
    d.icon,
    d.amountMinor,
    d.currency,
    d.cycle,
    d.anchorDate,
    d.source,
    Date.now(),
  );

export const updateSubscription = (db: SQLiteDatabase, id: number, d: SubscriptionDraft) =>
  db.runAsync(
    `UPDATE subscriptions SET name = ?, icon = ?, amount_minor = ?, currency = ?, cycle = ?, anchor_date = ?, source = ?
     WHERE id = ?`,
    d.name,
    d.icon,
    d.amountMinor,
    d.currency,
    d.cycle,
    d.anchorDate,
    d.source,
    id,
  );

export const deleteSubscription = (db: SQLiteDatabase, id: number) =>
  db.runAsync("DELETE FROM subscriptions WHERE id = ?", id);
