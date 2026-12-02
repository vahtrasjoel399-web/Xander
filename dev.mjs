// npm run dev: the static site plus the two functions, without any build. Data goes to .data/content.json.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const PORT = Number(process.env.PORT || 4321);
const root = import.meta.dirname;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json' };
const open = /^\/(et|ru|en|admin|assets)\/|^\/(index\.html|robots\.txt|sitemap\.xml)?$/;   // nothing else is served
const { headers: rules } = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://' + req.headers.host);
    const api = url.pathname.match(/^\/api\/(content|session)\/?$/);
    if (api) {
      const handler = (await import('./api/' + api[1] + '.js'))[req.method];
      if (!handler) { res.writeHead(405).end(); return; }
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = await handler(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    if (url.pathname === '/') { res.writeHead(307, { Location: '/et/' }).end(); return; }
    let path = decodeURIComponent(url.pathname);
    if (/^\/(et|ru|en|admin)$/.test(path)) path += '/';
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(root, path));
    if (!open.test(path) || !file.startsWith(root + sep) || !(await stat(file).catch(() => null))?.isFile()) { res.writeHead(404).end('Not found'); return; }
    const h = { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' };
    for (const r of rules) if (new RegExp('^' + r.source + '$').test(url.pathname)) for (const x of r.headers) if (x.key !== 'Cache-Control') h[x.key] = x.value;
    res.writeHead(200, h).end(await readFile(file));
  } catch (e) { console.error(e); res.writeHead(500).end(); }
}).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/et/   admin: http://127.0.0.1:${PORT}/admin/`));
