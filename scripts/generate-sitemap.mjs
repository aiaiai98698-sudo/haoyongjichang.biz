import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const SITE_URL = 'https://haoyongjichang.biz';
const FALLBACK_DATE = '2026-12-05';

function extractLastMod(html) {
  const m = html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
  return m ? m[1] : FALLBACK_DATE;
}

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue;
      walkHtml(full, acc);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const files = walkHtml(DIST_DIR);
const urlEntries = new Map();

for (const file of files) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  if (rel === '404.html' || rel.startsWith('reports/') || rel.startsWith('search/')) continue;
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;

  let urlPath = '/' + rel;
  if (urlPath === '/index.html') {
    urlPath = '/';
  } else if (urlPath.endsWith('/index.html')) {
    urlPath = urlPath.slice(0, -'index.html'.length);
  } else if (urlPath.endsWith('.html')) {
    urlPath = urlPath.slice(0, -'.html'.length) + '/';
  }
  const fullUrl = `${SITE_URL}${urlPath}`;
  if (!urlEntries.has(fullUrl)) {
    urlEntries.set(fullUrl, extractLastMod(html));
  }
}

const sortedEntries = [...urlEntries.entries()].sort((a, b) => a[0].localeCompare(b[0]));

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sortedEntries.map(([u, lastmod]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
console.log(`Generated sitemap.xml with ${sortedEntries.length} public indexable URLs`);
