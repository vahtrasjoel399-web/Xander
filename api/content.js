import { clean, json, readContent, readJson, sameOrigin, signedIn, storeReady, writeContent } from './_lib.js';

/* GET            what the site shows, cached by the CDN for a minute
   GET ?edit=1    the same for the admin page, never cached
   PUT            save, signed in only */
export async function GET(request) {
  const edit = new URL(request.url).searchParams.has('edit');
  if (edit && !signedIn(request)) return json({ error: 'signin' }, 401);
  try {
    const data = await readContent();
    if (edit) return json({ data });
    return json(data ? { data } : {}, 200, { 'Cache-Control': 'no-cache', 'Vercel-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=60' });
  } catch (e) {
    console.error('content read failed', e);
    return json({ error: 'store' }, 503);
  }
}

export async function PUT(request) {
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  if (!signedIn(request)) return json({ error: 'signin' }, 401);
  if (!storeReady()) return json({ error: 'nostore' }, 503);
  const { data, error, field } = clean(await readJson(request, 20000));
  if (error) return json({ error, field }, 400);
  data.updatedAt = new Date().toISOString();
  try {
    await writeContent(data);
    return json({ ok: true, data });
  } catch (e) {
    console.error('content write failed', e);
    return json({ error: 'store' }, 503);
  }
}
