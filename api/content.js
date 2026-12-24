// GET /api/content: what the site shows. It is edited in Sanity Studio (../studio) and read here
// from the public dataset, so there is no key or password. The CDN keeps the answer for a minute.
const QUERY = `*[_id == "xander"][0]{
  ...,
  "photos": {
    "panelBefore": photoPanelBefore{crop, hotspot, "a": asset->{url, "d": metadata.dimensions}},
    "panelAfter": photoPanelAfter{crop, hotspot, "a": asset->{url, "d": metadata.dimensions}},
    "panel": photoPanel{crop, hotspot, "a": asset->{url, "d": metadata.dimensions}},
    "lighting": photoLighting{crop, hotspot, "a": asset->{url, "d": metadata.dimensions}},
    "sockets": photoSockets{crop, hotspot, "a": asset->{url, "d": metadata.dimensions}},
    "cable": photoCable{crop, hotspot, "a": asset->{url, "d": metadata.dimensions}}
  }
}`;
const API = 'https://coyisrz1.api.sanity.io/v2025-02-19/data/query/production?perspective=published&query=';
const SERVICES = ['installation', 'panel', 'lighting', 'floor', 'fault', 'low'];
const WIDE = ['panelBefore', 'panelAfter'];   // 4:3, the rest are 3:4

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });

/* Cuts the photo to the shape of its place on the page, keeping the hotspot the editor picked. */
function photoUrl(p, wide) {
  if (!p?.a?.url) return '';
  const [w, h] = wide ? [960, 720] : [900, 1200];
  const q = new URLSearchParams({ w, h, fit: 'crop', crop: 'focalpoint', auto: 'format', q: '80' });
  const { crop, hotspot, a: { d } } = p;
  const c = { left: 0, right: 0, top: 0, bottom: 0, ...crop };
  const width = 1 - c.left - c.right, height = 1 - c.top - c.bottom;
  if (crop) q.set('rect', [c.left * d.width, c.top * d.height, width * d.width, height * d.height].map(Math.round).join(','));
  if (hotspot) {
    q.set('fp-x', Math.min(1, Math.max(0, (hotspot.x - c.left) / width)).toFixed(3));
    q.set('fp-y', Math.min(1, Math.max(0, (hotspot.y - c.top) / height)).toFixed(3));
  }
  return p.a.url + '?' + q;
}

export function shape(doc) {
  const three = v => ({ et: v?.et || '', ru: v?.ru || '', en: v?.en || '' });
  return {
    showPrices: doc.showPrices !== false,
    prices: Object.fromEntries(SERVICES.map(s => {
      const p = doc[s] || {};
      return [s, { amount: (p.amount || '').replace('.', ','), unit: p.unit === 'none' ? '' : p.unit || '', from: p.from !== false }];
    })),
    hours: three(doc.hours),
    response: three(doc.response),
    callout: three(doc.callout),
    warranty: three(doc.warranty),
    mtr: doc.mtr || '',
    certificate: doc.certificate || '',
    emergency: doc.emergency === true,
    photos: Object.fromEntries(Object.entries(doc.photos || {}).map(([k, v]) => [k, photoUrl(v, WIDE.includes(k))]).filter(([, url]) => url)),
  };
}

export async function GET() {
  try {
    const r = await fetch(API + encodeURIComponent(QUERY), { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('sanity ' + r.status);
    const { result } = await r.json();
    return json(result ? { data: shape(result) } : {}, 200, { 'Cache-Control': 'no-cache', 'Vercel-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=60' });
  } catch (e) {
    console.error('content read failed', e);
    return json({ error: 'store' }, 503);
  }
}
