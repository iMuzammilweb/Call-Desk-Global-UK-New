/**
 * Cloudflare D1 persistence for the in-memory Database (db.ts).
 *
 * Storage model: each collection (content, services, leads, orders, …) is a JSON
 * document split into ≤500 KB parts in `cd_collections`. A request loads the
 * collections it needs, works on them in memory, and writes back only the ones
 * that changed.
 *
 * Concurrency: `cd_meta.rev` is a random token that changes on every write. A
 * commit runs as one D1 batch (a single transaction): it swaps rev from the value
 * it loaded to a new one, and each data write only applies if that swap happened.
 * If another request wrote first, nothing is applied and the caller retries
 * (tx.ts) on fresh data, so concurrent writes are never lost.
 *
 * First run: tables are created and filled from data/calling_desk_db.json
 * automatically. No migration command is needed.
 */
import { env } from 'cloudflare:workers';
import seed from '../../data/calling_desk_db.json';
import { COLLECTIONS, Database, PUBLIC_COLLECTIONS, normalizeData, type CollectionName, type DatabaseSchema } from './db';

const PART_SIZE = 500_000; // characters per row; D1 rows can be up to 2 MB

export class ConflictError extends Error {
  constructor() {
    super('Concurrent write detected');
  }
}

function d1(): D1Database {
  const binding = (env as { DB?: D1Database }).DB;
  if (!binding) throw new Error('D1 binding "DB" is missing. Check wrangler.jsonc.');
  return binding;
}

let ready: Promise<void> | null = null;

/** Create tables and seed them once per isolate (idempotent). */
function ensureReady(): Promise<void> {
  ready ??= (async () => {
    const DB = d1();
    await DB.batch([
      DB.prepare('CREATE TABLE IF NOT EXISTS cd_collections (name TEXT NOT NULL, part INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (name, part))'),
      DB.prepare('CREATE TABLE IF NOT EXISTS cd_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)'),
    ]);
    const rev = await DB.prepare("SELECT value FROM cd_meta WHERE key = 'rev'").first<{ value: string }>();
    if (rev) return;

    // Empty database: seed it. INSERT OR IGNORE keeps this safe if two isolates race.
    const data = normalizeData(seed as unknown as Partial<DatabaseSchema>);
    const stmts = [DB.prepare("INSERT OR IGNORE INTO cd_meta (key, value) VALUES ('rev', ?)").bind(crypto.randomUUID())];
    for (const name of COLLECTIONS) {
      split(JSON.stringify(data[name] ?? null)).forEach((chunk, part) =>
        stmts.push(DB.prepare('INSERT OR IGNORE INTO cd_collections (name, part, data) VALUES (?, ?, ?)').bind(name, part, chunk)),
      );
    }
    await DB.batch(stmts);
  })().catch((err) => {
    ready = null; // retry on the next request
    throw err;
  });
  return ready;
}

function split(text: string): string[] {
  const parts: string[] = [];
  for (let i = 0; i < text.length; i += PART_SIZE) parts.push(text.slice(i, i + PART_SIZE));
  return parts.length ? parts : ['null'];
}

export interface LoadedDb {
  db: Database;
  rev: string;
  /** JSON of each loaded collection as read, to detect what changed. */
  original: Map<CollectionName, string>;
}

/** Load collections (all by default) as one consistent snapshot. */
export async function loadDb(names: readonly CollectionName[] = COLLECTIONS, writable = true): Promise<LoadedDb> {
  await ensureReady();
  const DB = d1();
  const placeholders = names.map(() => '?').join(',');
  const [revRes, rowsRes] = await DB.batch<any>([
    DB.prepare("SELECT value FROM cd_meta WHERE key = 'rev'"),
    DB.prepare(`SELECT name, part, data FROM cd_collections WHERE name IN (${placeholders}) ORDER BY name, part`).bind(...names),
  ]);

  const joined = new Map<string, string>();
  for (const row of rowsRes.results as { name: string; data: string }[]) {
    joined.set(row.name, (joined.get(row.name) || '') + row.data);
  }
  const parsed: Record<string, unknown> = {};
  const original = new Map<CollectionName, string>();
  for (const name of names) {
    const text = joined.get(name);
    if (text === undefined) continue;
    const value = JSON.parse(text);
    if (value !== null) parsed[name] = value;
    original.set(name, JSON.stringify(value));
  }

  return {
    db: new Database(normalizeData(parsed as Partial<DatabaseSchema>), writable),
    rev: (revRes.results[0] as { value: string } | undefined)?.value || '',
    original,
  };
}

/** Write changed collections. Throws ConflictError if someone else wrote since loadDb(). */
export async function commit(loaded: LoadedDb): Promise<void> {
  const data = loaded.db.snapshot();
  const changed = [...loaded.original.keys()].filter((name) => JSON.stringify(data[name] ?? null) !== loaded.original.get(name));
  if (!changed.length) return;

  const DB = d1();
  const next = crypto.randomUUID();
  const guard = "(SELECT value FROM cd_meta WHERE key = 'rev') = ?";
  const stmts = [DB.prepare("UPDATE cd_meta SET value = ? WHERE key = 'rev' AND value = ?").bind(next, loaded.rev)];
  for (const name of changed) {
    const parts = split(JSON.stringify(data[name] ?? null));
    stmts.push(DB.prepare(`DELETE FROM cd_collections WHERE name = ? AND ${guard}`).bind(name, next));
    parts.forEach((chunk, part) =>
      stmts.push(DB.prepare(`INSERT INTO cd_collections (name, part, data) SELECT ?, ?, ? WHERE ${guard}`).bind(name, part, chunk, next)),
    );
  }
  // Public content changed: bump public_rev so cached pages are rebuilt (middleware.ts).
  if (changed.some((name) => PUBLIC_COLLECTIONS.includes(name))) {
    stmts.push(
      DB.prepare(
        `INSERT INTO cd_meta (key, value) SELECT 'public_rev', ? WHERE ${guard} ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      ).bind(next, next),
    );
  }
  const results = await DB.batch(stmts);
  if (results[0].meta.changes !== 1) throw new ConflictError();
}

/** Changes whenever public site content is saved; used as the page-cache version. */
export async function publicRev(): Promise<string> {
  await ensureReady();
  const row = await d1().prepare("SELECT value FROM cd_meta WHERE key = 'public_rev'").first<{ value: string }>();
  return row?.value || 'initial';
}

/** A value kept in cd_meta, created on first use (used for the session secret). */
export async function metaValue(key: string, create: () => string): Promise<string> {
  await ensureReady();
  const DB = d1();
  await DB.prepare('INSERT OR IGNORE INTO cd_meta (key, value) VALUES (?, ?)').bind(key, create()).run();
  const row = await DB.prepare('SELECT value FROM cd_meta WHERE key = ?').bind(key).first<{ value: string }>();
  return row!.value;
}
