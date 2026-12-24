// Puts the real domain into every page, the sitemap, robots.txt and llms.txt.
//   npm run domain -- xanderteenus.ee
// Run it once, when the domain is connected in Vercel. Running it again with another domain also works.
import { readFileSync, writeFileSync } from 'node:fs';

const input = (process.argv[2] || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(input)) {
  console.error('Usage: npm run domain -- example.ee');
  process.exit(1);
}
const files = ['et/index.html', 'ru/index.html', 'en/index.html', 'sitemap.xml', 'robots.txt', 'llms.txt'];
const root = new URL('..', import.meta.url);
let total = 0;
for (const f of files) {
  const path = new URL(f, root), text = readFileSync(path, 'utf8');
  // first run: the placeholder; later runs: whatever domain was put in before
  const out = text.replace(/https:\/\/(\[DOMAIN\]|[a-z0-9.-]+\.[a-z]{2,})(?=\/(et|ru|en)\/|\/sitemap\.xml|\/assets\/img\/|\/#|\/")/g, (m, d) => (total++, 'https://' + input));
  writeFileSync(path, out);
}
console.log(`${total} links now point to https://${input}`);
