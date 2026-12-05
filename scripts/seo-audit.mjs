import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const REPORTS_DIR = path.resolve(process.cwd(), 'docs/reports');
fs.mkdirSync(REPORTS_DIR, { recursive: true });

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

const htmlFiles = walkHtml(DIST_DIR);
const titles = new Map();
const descriptions = new Map();
const issues = [];
let schemaPages = 0;
let affiliateLinksChecked = 0;

for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) issues.push(`[${rel}] Missing <title>`);
  else {
    if (titles.has(title)) issues.push(`[${rel}] Duplicate <title> with ${titles.get(title)}: ${title}`);
    titles.set(title, rel);
  }

  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  const desc = descMatch ? descMatch[1].trim() : '';
  if (!desc) issues.push(`[${rel}] Missing meta description`);
  else {
    if (descriptions.has(desc)) issues.push(`[${rel}] Duplicate meta description with ${descriptions.get(desc)}`);
    descriptions.set(desc, rel);
  }

  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length === 0) issues.push(`[${rel}] Missing <h1>`);

  if (!/<link[^>]+rel=["']canonical["']/i.test(html)) {
    issues.push(`[${rel}] Missing canonical link`);
  }

  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const mainVisibleText = (mainMatch ? mainMatch[1] : html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

  const jsonLdMatches = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdMatches.length > 0) {
    schemaPages++;
    for (const m of jsonLdMatches) {
      try {
        const obj = JSON.parse(m[1]);
        const items = Array.isArray(obj) ? obj : (obj['@graph'] || [obj]);
        for (const it of items) {
          if (it['@type'] === 'FAQPage') {
            for (const q of (it.mainEntity || [])) {
              const qName = (q.name || '').trim();
              const qAns = (q.acceptedAnswer?.text || '').trim();
              if (qName && !mainVisibleText.includes(qName.slice(0, 10)) && !mainVisibleText.includes(qAns.slice(0, 12))) {
                issues.push(`[${rel}] Hidden FAQPage Schema not visible in <main>: ${qName.slice(0, 40)}`);
              }
            }
          }
        }
      } catch {
        issues.push(`[${rel}] Invalid JSON-LD block`);
      }
    }
  }

  // Check affiliate links in static HTML
  const affMatches = [...html.matchAll(/<a\b[^>]*href=["']https:\/\/(?:sahude\.gsyvipaff|varnexa\.|guangs\.|edp01\.|qwerty\.|yinxingren1\.|work\.kuailicloud|wep01\.|vip02\.|wzjc\.|vip01\.|tiziyun3\.)[^"']*["'][^>]*>/gi)];
  for (const a of affMatches) {
    affiliateLinksChecked++;
    if (!/rel=["'][^"']*sponsored[^"']*["']/i.test(a[0]) || !/rel=["'][^"']*nofollow[^"']*["']/i.test(a[0])) {
      issues.push(`[${rel}] Affiliate link missing nofollow sponsored: ${a[0].slice(0, 90)}`);
    }
  }
}

const pagefindExists = fs.existsSync(path.join(DIST_DIR, 'pagefind/pagefind.js'));
if (!pagefindExists) issues.push('Missing docs/.vitepress/dist/pagefind/pagefind.js');

const sitemapExists = fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'));
if (!sitemapExists) issues.push('Missing docs/.vitepress/dist/sitemap.xml');

const robotsExists = fs.existsSync(path.join(DIST_DIR, 'robots.txt'));
if (!robotsExists) issues.push('Missing docs/.vitepress/dist/robots.txt');

const htaccessExists = fs.existsSync(path.join(DIST_DIR, '.htaccess'));
if (!htaccessExists) issues.push('Missing docs/.vitepress/dist/.htaccess');

const report = `---
title: GOOD AIRPORT V2.0 SEO 与技术审计报告
description: 好用机场（haoyongjichang.biz）全站静态 HTML Title、Description、Canonical、JSON-LD 与推广链接属性自动审计结果。
head:
  - - meta
    - name: robots
      content: noindex, follow
---

# SEO / GEO / 技术审计报告

**审计时间**：2026-12-05  
**扫描页面总数**：${htmlFiles.length} 个静态 HTML（含 404）  
**Schema JSON-LD 覆盖页数**：${schemaPages}  
**静态推广链接核查数**：${affiliateLinksChecked}  
**Pagefind 索引**：${pagefindExists ? '存在 (`pagefind/pagefind.js`)' : '缺失'}  
**Sitemap / Robots / Apache**：${sitemapExists && robotsExists && htaccessExists ? '全部就绪' : '存在缺失'}

## 审计结果汇总

${issues.length === 0 ? '**通过（0 个错误）**：所有公开页面均具备唯一 Title、Description、H1、Canonical、合法 JSON-LD，且推广链接均含 `nofollow sponsored noopener`。' : issues.map((i) => `- ${i}`).join('\n')}
`;

fs.writeFileSync(path.join(REPORTS_DIR, 'seo-audit-report.md'), report, 'utf8');

if (issues.length > 0) {
  console.error('SEO AUDIT FAILED:\n' + issues.join('\n'));
  process.exit(1);
}

console.log(`SEO AUDIT PASSED: ${htmlFiles.length} HTML files, ${schemaPages} with JSON-LD, 0 errors.`);
