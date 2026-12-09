/* Shared data store for the ELMS prototype (Neon Postgres).
   One row per Storage key, value kept as JSON:  elms_store(key text primary key, value jsonb, updated_at timestamptz)
   GET                      → { rows: { key: value, ... } }
   POST { set: {k: v, ...} } → upsert the given keys
   POST { remove: [k, ...] } → delete the given keys
   DATABASE_URL comes from the Netlify environment; it is never sent to the browser. */
import { neon } from '@neondatabase/serverless';

const KEY_RE = /^[A-Za-z0-9_\-:.|]{1,200}$/;
const json = (code, body) => new Response(JSON.stringify(body), { status: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  const url = process.env.DATABASE_URL;
  if (!url) return json(503, { error: 'store not configured' });
  const sql = neon(url);
  try {
    if (req.method === 'GET') {
      const r = await sql`SELECT key, value FROM elms_store`;
      return json(200, { rows: Object.fromEntries(r.map(x => [x.key, x.value])) });
    }
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      const set = body && typeof body.set === 'object' && body.set ? body.set : {};
      const rm = Array.isArray(body && body.remove) ? body.remove : [];
      const keys = Object.keys(set).filter(k => KEY_RE.test(k));
      if (keys.length > 500 || rm.length > 500) return json(400, { error: 'too many keys' });
      for (const k of keys) {
        await sql`INSERT INTO elms_store (key, value, updated_at) VALUES (${k}, ${JSON.stringify(set[k])}::jsonb, now())
                  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
      }
      for (const k of rm.filter(k => typeof k === 'string' && KEY_RE.test(k))) await sql`DELETE FROM elms_store WHERE key = ${k}`;
      return json(200, { ok: true, set: keys.length, removed: rm.length });
    }
    return json(405, { error: 'method not allowed' });
  } catch (e) {
    return json(500, { error: 'store error' });
  }
};

export const config = { path: '/api/store' };
