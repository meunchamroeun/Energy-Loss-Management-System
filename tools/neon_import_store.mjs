/* Load an /api/store backup into a Neon database (the table the Vercel /api/store uses).
   Usage:  DATABASE_URL='postgresql://…' node tools/neon_import_store.mjs backup/db-2026-12-17/elms_store.json
   The connection string is read from the environment only and is never printed. */
import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL;
const file = process.argv[2];
if (!url || !file) { console.error('Set DATABASE_URL and pass the backup file.'); process.exit(1); }

const rows = JSON.parse(readFileSync(file, 'utf8')).rows || {};
const sql = neon(url);

await sql`CREATE TABLE IF NOT EXISTS elms_store (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now())`;

let n = 0;
for (const [k, v] of Object.entries(rows)) {
  await sql`INSERT INTO elms_store (key, value, updated_at) VALUES (${k}, ${JSON.stringify(v)}::jsonb, now())
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
  n++;
}
const [c] = await sql`SELECT count(*)::int AS keys, pg_size_pretty(sum(pg_column_size(value))) AS size FROM elms_store`;
console.log(`Imported ${n} keys · table now has ${c.keys} keys · ${c.size}`);
