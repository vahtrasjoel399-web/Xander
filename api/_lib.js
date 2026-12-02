// Shared by the two functions. Files starting with "_" are not turned into endpoints.
import { createHash, createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

const PATH = 'content.json';
const HOURS = 12;
const onVercel = !!process.env.VERCEL;
const COOKIE = onVercel ? '__Host-xander' : 'xander';

/* ---------- answers ---------- */
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });

/* ---------- storage: private Vercel Blob, or a local file in development ---------- */
export const storeReady = () => !onVercel || !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const useBlob = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export async function readContent() {
  if (useBlob()) {
    const { get } = await import('@vercel/blob');
    const r = await get(PATH, { access: 'private', useCache: false });
    return r && r.stream ? JSON.parse(await new Response(r.stream).text()) : null;
  }
  if (onVercel) return null;
  const { readFile } = await import('node:fs/promises');
  try { return JSON.parse(await readFile('.data/' + PATH, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}

export async function writeContent(data) {
  const body = JSON.stringify(data);
  if (useBlob()) {
    const { put } = await import('@vercel/blob');
    await put(PATH, body, { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 });
    return;
  }
  const { mkdir, writeFile } = await import('node:fs/promises');
  await mkdir('.data', { recursive: true });
  await writeFile('.data/' + PATH, body);
}

/* ---------- password and session ---------- */
const password = () => process.env.ADMIN_PASSWORD || '';
export const passwordReady = () => password().length >= 14;

const digest = s => createHash('sha256').update(String(s)).digest();
export const passwordOk = given => passwordReady() && timingSafeEqual(digest(given), digest(password()));

let key;   // changing the password signs everyone out
const sign = s => {
  key ||= scryptSync(password(), 'xander-session-v1', 32);
  return createHmac('sha256', key).update(s).digest('base64url');
};

const cookie = (value, age) => `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${onVercel ? '; Secure' : ''}`;
export function newSession() {
  const exp = String(Date.now() + HOURS * 3600e3);
  return cookie(exp + '.' + sign(exp), HOURS * 3600);
}
export const endSession = () => cookie('', 0);

export function signedIn(request) {
  if (!passwordReady()) return false;
  const raw = (request.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (!raw) return false;
  const [exp, mac] = raw.slice(COOKIE.length + 1).split('.');
  if (!/^\d+$/.test(exp || '') || !mac || Number(exp) < Date.now()) return false;
  const a = Buffer.from(mac), b = Buffer.from(sign(exp));
  return a.length === b.length && timingSafeEqual(a, b);
}

/* Writes must come from this site. */
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function readJson(request, limit) {
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) return null;
  const text = await request.text();
  if (text.length > limit) return null;
  try { return JSON.parse(text); } catch { return null; }
}

/* ---------- what may be saved ---------- */
export const SERVICES = ['installation', 'panel', 'lighting', 'floor', 'fault', 'low'];
export const UNITS = ['', 'h', 'm2', 'pc'];
const LANGS = ['et', 'ru', 'en'];
const line = (v, max) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const three = (v, max) => Object.fromEntries(LANGS.map(l => [l, line(v && v[l], max)]));

/* Returns { data } or { error, field }. Unknown keys are dropped. */
export function clean(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'format' };
  const prices = {};
  for (const s of SERVICES) {
    const p = (input.prices && input.prices[s]) || {};
    const amount = line(String(p.amount ?? ''), 12).replace('.', ',');
    if (amount && !/^\d{1,5}(,\d{1,2})?$/.test(amount)) return { error: 'price', field: s };
    prices[s] = { amount, unit: UNITS.includes(p.unit) ? p.unit : '', from: p.from !== false };
  }
  return {
    data: {
      showPrices: input.showPrices !== false,
      prices,
      hours: three(input.hours, 80),
      response: three(input.response, 240),
      callout: three(input.callout, 240),
      warranty: three(input.warranty, 240),
      mtr: line(input.mtr, 40),
      certificate: line(input.certificate, 60),
      emergency: input.emergency === true,
    },
  };
}
