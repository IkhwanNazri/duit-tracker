import type { SQLiteDatabase } from "expo-sqlite";
import type { Direction, Source } from "./parsers";

export const DATABASE_NAME = "duit.db";
const DATABASE_VERSION = 1;

export const migrateDbIfNeeded = async (db: SQLiteDatabase): Promise<void> => {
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

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
};

export type TransactionRow = {
  id: number;
  source: Source;
  direction: Direction;
  amount_sen: number;
  counterparty: string | null;
  method: string;
  category: string | null;
  occurred_at: number;
};

export type RawNotificationRow = {
  id: number;
  app_name: string;
  title: string;
  text: string;
  posted_at: number;
  source: Source | null;
  transaction_id: number | null;
};

export type MonthSummary = { inSen: number; outSen: number };

export const getRecentTransactions = (db: SQLiteDatabase, limit = 100) =>
  db.getAllAsync<TransactionRow>(
    "SELECT * FROM transactions ORDER BY occurred_at DESC LIMIT ?",
    limit,
  );

export const getRawNotifications = (db: SQLiteDatabase, limit = 100) =>
  db.getAllAsync<RawNotificationRow>(
    `SELECT r.id, r.app_name, r.title, r.text, r.posted_at, r.source, t.id AS transaction_id
     FROM raw_notifications r LEFT JOIN transactions t ON t.raw_id = r.id
     ORDER BY r.posted_at DESC LIMIT ?`,
    limit,
  );

export const getMonthSummary = async (db: SQLiteDatabase, now = new Date()): Promise<MonthSummary> => {
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
  const row = await db.getFirstAsync<{ in_sen: number | null; out_sen: number | null }>(
    `SELECT
       SUM(CASE WHEN direction = 'in' THEN amount_sen END) AS in_sen,
       SUM(CASE WHEN direction = 'out' THEN amount_sen END) AS out_sen
     FROM transactions WHERE occurred_at >= ? AND occurred_at < ?`,
    start,
    end,
  );
  return { inSen: row?.in_sen ?? 0, outSen: row?.out_sen ?? 0 };
};
