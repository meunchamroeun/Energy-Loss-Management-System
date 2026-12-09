/* Shared data store for the ELMS prototype on Vercel (Neon Postgres).
   Same contract as netlify/functions/store.mjs:
   GET                       → { rows: { key: value, ... } }
   POST { set: {k: v}, remove: [k] } → upsert / delete
   DATABASE_URL comes from the Vercel environment; it is never sent to the browser. */
import { neon } from '@neondatabase/serverless';

const KEY_RE = /^[A-Za-z0-9_\-:.|]{1,200}$/;
/* the Netlify deploy preview may send its saved data once, to move it here */
const CORS = { 'access-control-allow-origin': 'https://deploy-preview-1--elms-ui-prototype.netlify.app', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
const json = (code, body) => new Response(JSON.stringify(body), { status: code, headers: Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, CORS) });
export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }
const db = () => (process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null);

export async function GET() {
  const sql = db(); if (!sql) return json(503, { error: 'store not configured' });
  try { const r = await sql`SELECT key, value FROM elms_store`; return json(200, { rows: Object.fromEntries(r.map(x => [x.key, x.value])) }); }
  catch (e) { return json(500, { error: 'store error' }); }
}

export async function POST(req) {
  const sql = db(); if (!sql) return json(503, { error: 'store not configured' });
  try {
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
  } catch (e) { return json(500, { error: 'store error' }); }
}
