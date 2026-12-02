import { endSession, json, newSession, passwordOk, passwordReady, readJson, sameOrigin, signedIn, storeReady } from './_lib.js';

/* Slows guessing down on a warm instance. Add a Vercel Firewall rate limit for /api/session as well. */
const tries = new Map();
const WINDOW = 15 * 60e3, MAX = 8;
function blocked(ip) {
  const now = Date.now();
  if (tries.size > 500) for (const [k, v] of tries) if (now - v.t > WINDOW) tries.delete(k);
  const e = tries.get(ip);
  if (!e || now - e.t > WINDOW) return false;
  return e.n >= MAX;
}
function failed(ip) {
  const now = Date.now(), e = tries.get(ip);
  if (!e || now - e.t > WINDOW) tries.set(ip, { n: 1, t: now }); else e.n++;
}

export function GET(request) {
  return json({ signedIn: signedIn(request), password: passwordReady(), store: storeReady() });
}

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  if (!passwordReady()) return json({ error: 'setup' }, 503);
  const ip = request.headers.get('x-real-ip') || 'local';
  if (blocked(ip)) return json({ error: 'wait' }, 429);
  failed(ip);   // counted before the check, so parallel guesses do not slip through
  const body = await readJson(request, 1000);
  await new Promise(r => setTimeout(r, 500));
  if (!body || typeof body.password !== 'string' || !passwordOk(body.password)) return json({ error: 'password' }, 401);
  tries.delete(ip);
  return json({ ok: true }, 200, { 'Set-Cookie': newSession() });
}

export function DELETE(request) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  return json({ ok: true }, 200, { 'Set-Cookie': endSession() });
}
