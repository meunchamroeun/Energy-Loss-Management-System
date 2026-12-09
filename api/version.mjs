/* Which build is live: the browser checks this to load a new push by itself */
export function GET() {
  const v = process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || 'dev';
  return new Response(JSON.stringify({ v: v.slice(0, 12), msg: (process.env.VERCEL_GIT_COMMIT_MESSAGE || '').split('\n')[0].slice(0, 120) }),
    { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
