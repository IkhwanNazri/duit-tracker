import type { SQLiteDatabase } from "expo-sqlite";
import { drainNotifications } from "../modules/notification-listener/src";
import { detectSource, parseNotification, type Source } from "./parsers";

const insertTransaction = async (
  db: SQLiteDatabase,
  rawId: number,
  source: Source,
  title: string,
  text: string,
  postedAt: number,
): Promise<boolean> => {
  const parsed = parseNotification(source, { title, text });
  if (!parsed) return false;

  await db.runAsync(
    `INSERT OR IGNORE INTO transactions
       (raw_id, source, direction, amount_sen, counterparty, method, occurred_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    rawId,
    parsed.source,
    parsed.direction,
    parsed.amountSen,
    parsed.counterparty,
    parsed.method,
    postedAt,
  );
  return true;
};

/** Moves queued notifications from the native listener into SQLite. Returns how many were new. */
export const ingestQueuedNotifications = async (db: SQLiteDatabase): Promise<number> => {
  const captured = drainNotifications();
  let added = 0;

  for (const n of captured) {
    const source = detectSource(`${n.packageName} ${n.appName}`);
    const result = await db.runAsync(
      `INSERT OR IGNORE INTO raw_notifications
         (dedupe_key, package_name, app_name, title, text, posted_at, source)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      n.key,
      n.packageName,
      n.appName,
      n.title,
      n.text,
      n.postedAt,
      source,
    );
    if (result.changes === 0) continue;
    added += 1;

    if (source) {
      await insertTransaction(db, result.lastInsertRowId, source, n.title, n.text, n.postedAt);
    }
  }

  return added;
};

/** Re-runs parsers on stored notifications that have no transaction yet (after a parser update). */
export const reparseUnmatched = async (db: SQLiteDatabase): Promise<number> => {
  const rows = await db.getAllAsync<{
    id: number;
    package_name: string;
    app_name: string;
    title: string;
    text: string;
    posted_at: number;
  }>(
    `SELECT r.id, r.package_name, r.app_name, r.title, r.text, r.posted_at
     FROM raw_notifications r LEFT JOIN transactions t ON t.raw_id = r.id
     WHERE t.id IS NULL`,
  );

  let matched = 0;
  for (const r of rows) {
    const source = detectSource(`${r.package_name} ${r.app_name}`);
    if (!source) continue;
    await db.runAsync("UPDATE raw_notifications SET source = ? WHERE id = ?", source, r.id);
    if (await insertTransaction(db, r.id, source, r.title, r.text, r.posted_at)) matched += 1;
  }
  return matched;
};
