import type { SQLiteDatabase } from "expo-sqlite";
import { drainNotifications } from "../modules/notification-listener/src";
import { getSetting, setSetting } from "./db";
import { findInternalTransferIds, type MatchableTransaction } from "./internal";
import { detectSource, parseNotification, PARSER_VERSION, type Direction, type Source } from "./parsers";

type RawRow = {
  id: number;
  package_name: string;
  app_name: string;
  title: string;
  text: string;
  posted_at: number;
};

const insertTransaction = async (db: SQLiteDatabase, raw: RawRow, source: Source): Promise<boolean> => {
  const parsed = parseNotification(source, { title: raw.title, text: raw.text });
  if (!parsed) return false;

  await db.runAsync(
    `INSERT OR IGNORE INTO transactions
       (raw_id, source, direction, amount_sen, counterparty, destination, method, occurred_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    raw.id,
    parsed.source,
    parsed.direction,
    parsed.amountSen,
    parsed.counterparty,
    parsed.destination,
    parsed.method,
    raw.posted_at,
  );
  return true;
};

/** Marks transfers between the owner's own accounts so totals don't double count them. */
export const recomputeInternalTransfers = async (db: SQLiteDatabase): Promise<void> => {
  const ownerName = (await getSetting(db, "owner_name")) ?? "";
  const rows = await db.getAllAsync<{
    id: number;
    source: Source;
    direction: Direction;
    amount_sen: number;
    counterparty: string | null;
    occurred_at: number;
  }>("SELECT id, source, direction, amount_sen, counterparty, occurred_at FROM transactions");

  const matchable: MatchableTransaction[] = rows.map((r) => ({
    id: r.id,
    source: r.source,
    direction: r.direction,
    amountSen: r.amount_sen,
    counterparty: r.counterparty,
    occurredAt: r.occurred_at,
  }));
  const internal = findInternalTransferIds(matchable, ownerName);

  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE transactions SET is_internal = 0");
    for (const id of internal) {
      await db.runAsync("UPDATE transactions SET is_internal = 1 WHERE id = ?", id);
    }
  });
};

/**
 * Re-links a goal's automatic entries: every transaction since the goal was created whose
 * notification text or counterparty contains the goal keyword counts towards it.
 */
export const relinkGoal = async (db: SQLiteDatabase, goalId: number): Promise<void> => {
  await db.runAsync("DELETE FROM goal_entries WHERE goal_id = ? AND transaction_id IS NOT NULL", goalId);
  const goal = await db.getFirstAsync<{ keyword: string | null; created_at: number }>(
    "SELECT keyword, created_at FROM goals WHERE id = ?",
    goalId,
  );
  const keyword = goal?.keyword?.trim();
  if (!goal || !keyword) return;

  const pattern = `%${keyword.toUpperCase()}%`;
  await db.runAsync(
    `INSERT OR IGNORE INTO goal_entries (goal_id, amount_sen, note, transaction_id, created_at)
     SELECT ?, t.amount_sen, 'auto', t.id, t.occurred_at
     FROM transactions t LEFT JOIN raw_notifications r ON r.id = t.raw_id
     WHERE t.occurred_at >= ?
       AND (UPPER(COALESCE(r.title, '') || ' ' || COALESCE(r.text, '')) LIKE ?
            OR UPPER(COALESCE(t.counterparty, '')) LIKE ?)`,
    goalId,
    goal.created_at,
    pattern,
    pattern,
  );
};

export const relinkAllGoals = async (db: SQLiteDatabase): Promise<void> => {
  const goals = await db.getAllAsync<{ id: number }>("SELECT id FROM goals WHERE keyword IS NOT NULL");
  for (const g of goals) await relinkGoal(db, g.id);
};

const afterTransactionsChanged = async (db: SQLiteDatabase) => {
  await recomputeInternalTransfers(db);
  await relinkAllGoals(db);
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
      await insertTransaction(
        db,
        {
          id: result.lastInsertRowId,
          package_name: n.packageName,
          app_name: n.appName,
          title: n.title,
          text: n.text,
          posted_at: n.postedAt,
        },
        source,
      );
    }
  }

  if (added > 0) await afterTransactionsChanged(db);
  return added;
};

/** Rebuilds every transaction from the stored raw notifications (after a parser change). */
export const rebuildTransactions = async (db: SQLiteDatabase): Promise<void> => {
  const raws = await db.getAllAsync<RawRow>(
    "SELECT id, package_name, app_name, title, text, posted_at FROM raw_notifications",
  );
  await db.runAsync("DELETE FROM transactions WHERE raw_id IS NOT NULL");
  for (const raw of raws) {
    const source = detectSource(`${raw.package_name} ${raw.app_name}`);
    await db.runAsync("UPDATE raw_notifications SET source = ? WHERE id = ?", source, raw.id);
    if (source) await insertTransaction(db, raw, source);
  }
  await afterTransactionsChanged(db);
  await setSetting(db, "parser_version", String(PARSER_VERSION));
};

/** Runs a rebuild once whenever the app ships with newer parsers. */
export const rebuildIfParsersChanged = async (db: SQLiteDatabase): Promise<void> => {
  const stored = await getSetting(db, "parser_version");
  if (stored !== String(PARSER_VERSION)) await rebuildTransactions(db);
};
