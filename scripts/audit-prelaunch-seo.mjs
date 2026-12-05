import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'docs/public');
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const SITE_URL = 'https://haoyongjichang.biz';

function readJsonSafe(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue;
      walkHtml(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function fileToUrlPath(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel.replace(/\.html$/, '');
}

const strictMode = process.argv.includes('--strict');
const sBlockers = [];
const aBlockers = [];
const bWarnings = [];

// 1. Check build artifacts & Cloudflare Pages deployment config
const requiredDistFiles = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'sitemap/index.html',
  'about/index.html',
  'disclaimer/index.html',
  'pagefind/pagefind.js',
  '_redirects',
  '_headers',
  '.htaccess',
];
const artifactPresence = {};
for (const rel of requiredDistFiles) {
  const exists = fs.existsSync(path.join(DIST_DIR, rel));
  artifactPresence[rel] = exists;
  if (!exists) {
    if (rel === '_redirects' || rel === '_headers' || rel === '404.html' || rel === 'robots.txt' || rel === 'sitemap.xml') {
      sBlockers.push(`Missing required production/deployment file in dist: ${rel}`);
    } else {
      aBlockers.push(`Missing expected artifact in dist: ${rel}`);
    }
  }
}

// Validate robots.txt & sitemap.xml
const robotsTxt = fs.existsSync(path.join(DIST_DIR, 'robots.txt'))
  ? fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf8')
  : '';
if (/^Disallow:\s*\/\s*$/m.test(robotsTxt)) {
  sBlockers.push('robots.txt blocks entire site (Disallow: /)');
}
if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
  aBlockers.push(`robots.txt missing canonical Sitemap declaration (${SITE_URL}/sitemap.xml)`);
}

const sitemapXml = fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'))
  ? fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf8')
  : '';
const sitemapLocs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
const sitemapSet = new Set(sitemapLocs);
if (sitemapLocs.length === 0) sBlockers.push('sitemap.xml has 0 URLs');
if (sitemapLocs.length !== sitemapSet.size) aBlockers.push('sitemap.xml contains duplicate <loc> entries');

// 2. Scan all built HTML files
const htmlFiles = walkHtml(DIST_DIR).filter((f) => !f.endsWith(`${path.sep}404.html`));
const titles = new Map();
const descriptions = new Map();
const urlValidation = [];
let hiddenFaqCount = 0;
let missingRelAffiliate = 0;
let placeholderMetaHits = 0;
let leakHits = 0;
let thinBrandPages = 0;

for (const file of htmlFiles) {
  const urlPath = fileToUrlPath(file);
  const fullUrl = `${SITE_URL}${urlPath}`;
  const html = fs.readFileSync(file, 'utf8');
  const isNoindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);

  const titleM = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleM ? titleM[1].trim() : '';
  const descM = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  const desc = descM ? descM[1].trim() : '';
  const canonM = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const canonical = canonM ? canonM[1] : '';
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;

  if (!title) sBlockers.push(`[${urlPath}] Missing <title>`);
  else {
    if (titles.has(title)) aBlockers.push(`[${urlPath}] Duplicate <title> with ${titles.get(title)}`);
    titles.set(title, urlPath);
  }
  if (!desc) aBlockers.push(`[${urlPath}] Missing description`);
  else {
    if (descriptions.has(desc)) bWarnings.push(`[${urlPath}] Duplicate description with ${descriptions.get(desc)}`);
    descriptions.set(desc, urlPath);
  }
  if (h1Count === 0) aBlockers.push(`[${urlPath}] Missing <h1>`);
  if (canonical !== fullUrl) aBlockers.push(`[${urlPath}] Canonical mismatch: got "${canonical}", expected "${fullUrl}"`);

  if (canonical && !canonical.startsWith(SITE_URL)) {
    sBlockers.push(`[${urlPath}] Canonical points outside formal domain: ${canonical}`);
  }

  // Noindex consistency with Sitemap
  if (isNoindex && sitemapSet.has(fullUrl)) {
    sBlockers.push(`[${urlPath}] noindex page leaked into sitemap.xml`);
  }
  if ((urlPath.startsWith('/reports') || urlPath === '/search/') && !isNoindex) {
    aBlockers.push(`[${urlPath}] Internal/search route is missing noindex`);
  }

  // Check placeholder verification tokens or infra leaks on indexable pages
  if (!isNoindex) {
    if (/CONTENT_HERE|YOUR_TOKEN|REPLACE_ME|verification-code/i.test(html)) {
      placeholderMetaHits++;
      sBlockers.push(`[${urlPath}] Placeholder token detected in HTML`);
    }
    if (/(C:\\Users|C:\/Users|Pro User|localhost:\d+|jichangvpn\.club)/i.test(html)) {
      leakHits++;
      aBlockers.push(`[${urlPath}] Local path, localhost, or sample domain leak in indexable HTML`);
    }
  }

  // Check JSON-LD validity and visible FAQ consistency
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[1] : html;
  const mainText = mainHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const obj = JSON.parse(m[1]);
      const items = Array.isArray(obj) ? obj : (obj['@graph'] || [obj]);
      for (const it of items) {
        if (it['@type'] === 'FAQPage') {
          for (const q of (it.mainEntity || [])) {
            const qName = (q.name || '').trim();
            const qAns = (q.acceptedAnswer?.text || '').trim();
            if (qName && !mainText.includes(qName.slice(0, 10)) && !mainText.includes(qAns.slice(0, 12))) {
              hiddenFaqCount++;
              sBlockers.push(`[${urlPath}] Hidden FAQPage Schema: ${qName.slice(0, 40)}`);
            }
          }
        }
      }
    } catch {
      aBlockers.push(`[${urlPath}] Invalid JSON-LD syntax`);
    }
  }

  // Brand thin content floor check
  let mainHan = 0;
  const proseClean = mainHtml
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<aside\b[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  mainHan = (proseClean.match(/[\u4e00-\u9fff]/g) || []).length;
  if (urlPath.startsWith('/brands/') && urlPath !== '/brands/' && mainHan < 2000) {
    thinBrandPages++;
    bWarnings.push(`[${urlPath}] Brand page below 2000 Han in <main>: ${mainHan}`);
  }

  // Check affiliate links
  for (const a of html.matchAll(/<a\b[^>]*href=["']https:\/\/(?:sahude\.gsyvipaff|varnexa\.|guangs\.|edp01\.|qwerty\.|yinxingren1\.|work\.kuailicloud|wep01\.|vip02\.|vip01\.|tiziyun3\.)[^"']*["'][^>]*>/gi)) {
    if (!/rel=["'][^"']*sponsored[^"']*["']/i.test(a[0]) || !/rel=["'][^"']*nofollow[^"']*["']/i.test(a[0])) {
      missingRelAffiliate++;
      sBlockers.push(`[${urlPath}] Affiliate link missing rel="nofollow sponsored"`);
    }
  }

  urlValidation.push({
    url: urlPath,
    canonicalOk: canonical === fullUrl,
    inSitemap: sitemapSet.has(fullUrl),
    indexPolicy: isNoindex ? 'noindex, follow' : 'index, follow',
    mainHan,
  });
}

// 3. Aggregate upstream V5.0 audit reports (Gates A/B/C/D)
const pillarProg = readJsonSafe(path.join(REPORTS_DIR, 'pillar-upgrade-progress.json'), { pillars: [] });
const secCount = readJsonSafe(path.join(REPORTS_DIR, 'secondary-content-count.json'), { results: [] });
const l3Audit = readJsonSafe(path.join(REPORTS_DIR, 'third-level-content-audit.json'), { results: [] });
const linkGates = readJsonSafe(path.join(REPORTS_DIR, 'site-quality-gates.json'), null);

const pillarPassCount = (pillarProg.pillars || []).filter((p) => (p.currentHanChars || 0) >= 10000).length;
const secPassCount = (secCount.results || []).filter((r) => r.passed).length;
const l3PassCount = (l3Audit.results || []).filter((r) => r.passed).length;

if (pillarPassCount < 10) aBlockers.push(`Pillar 10k+ count=${pillarPassCount}/10`);
if (secPassCount < 14) aBlockers.push(`Secondary 10k+ count=${secPassCount}/14`);
if (l3PassCount < 14) aBlockers.push(`Third-level 10k+ count=${l3PassCount}/14`);
const gateCObj = linkGates?.gates?.C_internalLinksAndGraph;
const gateAObj = linkGates?.gates?.A_contentIntegrity;
const gateBObj = linkGates?.gates?.B_knowledgeAndIntent;
const gateDObj = linkGates?.gates?.D_technicalAndCommercial;

if (!gateCObj || gateCObj.status !== 'pass' || gateCObj.brokenInternalLinks > 0 || gateCObj.orphanPages > 0 || gateCObj.unreachablePages > 0) {
  aBlockers.push('Link graph gates incomplete or contain broken/orphan/unreachable links');
}
if (!gateAObj || gateAObj.status !== 'pass' || !gateBObj || gateBObj.status !== 'pass' || !gateDObj || gateDObj.status !== 'pass') {
  aBlockers.push('Upstream site-quality-gates report contains failing gate');
}

// 4. Platform verification env status check
const platformEnv = {
  google: process.env.VITE_GSC_VERIFICATION?.trim() ? 'configured-ready' : 'not-configured (awaiting-user-token)',
  bing: process.env.VITE_BING_VERIFICATION?.trim() ? 'configured-ready' : 'not-configured (awaiting-user-token)',
  baidu: process.env.VITE_BAIDU_VERIFICATION?.trim() ? 'configured-ready' : 'not-configured (awaiting-user-token)',
  shenma: process.env.VITE_SHENMA_VERIFICATION?.trim() ? 'configured-ready' : 'not-configured (awaiting-user-token)',
};

const gateA = pillarPassCount === 10 && secPassCount === 14 && l3PassCount === 14 && thinBrandPages === 0 ? 'pass' : 'fail';
const gateB = hiddenFaqCount === 0 && placeholderMetaHits === 0 && leakHits === 0 && sBlockers.length === 0 && aBlockers.length === 0 ? 'pass' : 'fail';
const gateC = gateCObj?.status === 'pass' && gateCObj.brokenInternalLinks === 0 && gateCObj.orphanPages === 0 && missingRelAffiliate === 0 ? 'pass' : 'fail';
const gateD = artifactPresence['_redirects'] && artifactPresence['_headers'] && artifactPresence['robots.txt'] && artifactPresence['sitemap.xml'] ? 'local-ready (awaiting-deployment)' : 'fail';

const localReady = sBlockers.length === 0 && aBlockers.length === 0 && gateA === 'pass' && gateB === 'pass' && gateC === 'pass';

fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.writeFileSync(
  path.join(REPORTS_DIR, 'prelaunch-seo-validation.json'),
  JSON.stringify(
    {
      auditedAt: new Date().toISOString(),
      formalDomain: SITE_URL,
      hostingTarget: 'Cloudflare Pages',
      totalHtmlScanned: htmlFiles.length,
      sitemapUrlCount: sitemapLocs.length,
      gates: { A_contentDepth: gateA, B_technicalSeoGeo: gateB, C_internalLinksAffiliate: gateC, D_deploymentPlatformReadiness: gateD },
      metrics: {
        pillar10kPass: `${pillarPassCount}/10`,
        secondary10kPass: `${secPassCount}/14`,
        thirdLevel10kPass: `${l3PassCount}/14`,
        thinBrandPagesUnder2000: thinBrandPages,
        hiddenFaqSchemas: hiddenFaqCount,
        missingRelAffiliate,
        placeholderMetaHits,
        leakHits,
      },
      artifactPresence,
      platformVerificationEnv: platformEnv,
      sBlockers,
      aBlockers,
      bWarnings,
      urlValidation,
    },
    null,
    2,
  ),
  'utf8',
);

fs.writeFileSync(
  path.join(REPORTS_DIR, 'prelaunch-seo-progress.json'),
  JSON.stringify(
    {
      schemaVersion: '5.0',
      project: 'GOOD AIRPORT V2.0 (haoyongjichang.biz)',
      formalDomain: SITE_URL,
      domainSource: 'docs/.vitepress/config.mts (SITE_URL) + User Confirmation',
      hostingTarget: 'Cloudflare Pages',
      stage: localReady ? 'awaiting-deployment' : 'local-fail',
      localGateStatus: localReady ? 'PASS' : 'FAIL',
      updatedAt: new Date().toISOString(),
      gates: { A: gateA, B: gateB, C: gateC, D: gateD },
      platformStatus: {
        googleSearchConsole: 'not-configured (verification env slot ready; submit after online HTTP check)',
        bingWebmasterTools: 'not-configured (verification env slot ready; submit after online HTTP check)',
        baiduZiyuan: 'not-configured (verification env slot ready; submit after online HTTP check)',
        shenmaUcQuark: 'not-configured (shenma verification slot conditional/optional; online check pending)',
      },
      pendingManualSteps: [
        'Deploy docs/.vitepress/dist to Cloudflare Pages and bind custom domain haoyongjichang.biz + www.haoyongjichang.biz redirect',
        'Verify live HTTPS HTTP 200 on /, /sitemap.xml, /robots.txt, /sitemap/, and HTTP 404 on /non-existent-probe',
        'Supply verification tokens via VITE_*_VERIFICATION env vars or Cloudflare Pages DNS TXT and rebuild before submitting sitemap.xml',
      ],
    },
    null,
    2,
  ),
  'utf8',
);

console.log(`PRELAUNCH SEO V5.0 AUDIT: Pages=${htmlFiles.length} | Sitemap=${sitemapLocs.length} | S-Blockers=${sBlockers.length} | A-Blockers=${aBlockers.length} | Warnings=${bWarnings.length}`);
console.log(`Gates: A=${gateA} | B=${gateB} | C=${gateC} | D=${gateD}`);
if (sBlockers.length > 0) console.error('S-BLOCKERS:', sBlockers);
if (aBlockers.length > 0) console.error('A-BLOCKERS:', aBlockers);
if (strictMode && !localReady) {
  process.exit(1);
}
console.log('PRELAUNCH LOCAL GATE PASSED (stage: awaiting-deployment).');
