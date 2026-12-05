import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const DATA_DIR = path.resolve(process.cwd(), 'docs/data');
const RESEARCH_DIR = path.resolve(process.cwd(), 'research');
const BASELINE_PATH = path.join(REPORTS_DIR, 'internal-link-baseline.json');
const MIN_HAN_CHARS = 10000;

export const PROTECTED_10K_URLS = [
  '/recommend/',
  '/pricing/',
  '/brands/',
  '/reviews/guangsuyun-deep-review/',
  '/guides/beginner-buying-guide/',
  '/compare/gsy-vs-muguang/',
  '/reviews/gsy-99-vs-147/',
];

const EXEMPT_DEPTH_URLS = new Set(['/', '/tools/', '/compare/', '/search/']);

const PENDING_PILLAR_URLS = new Set([
  '/clients/',
  '/reviews/',
  '/guides/',
  '/network/',
  '/ai/',
  '/risk/',
  '/troubleshooting/',
]);

const PENDING_SECONDARY_URLS = new Set([
  '/reviews/speedtest-batch-2026-08-11/',
  '/guides/subscription-setup/',
  '/clients/clash-verge-rev/',
  '/clients/shadowrocket/',
  '/clients/v2rayn/',
  '/clients/v2rayng/',
  '/clients/sing-box/',
  '/clients/openclash/',
  '/clients/flclash/',
  '/clients/hiddify/',
  '/clients/karing/',
  '/clients/stash/',
]);

function walkHtml(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind' || entry.name === 'evidence') continue;
      walkHtml(full, acc);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

function htmlFileToUrl(filePath) {
  let rel = '/' + path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  if (rel === '/404.html') return '/404.html';
  if (rel === '/index.html') return '/';
  if (rel.endsWith('/index.html')) return rel.slice(0, -'index.html'.length);
  if (rel.endsWith('.html')) return rel.slice(0, -'.html'.length);
  return rel;
}

function escapeCsv(val) {
  const s = String(val ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x27;/gi, "'");
}

function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\u200B/g, '').replace(/\s+/g, ' ').trim());
}

function countHan(text) {
  const m = String(text || '').match(/\p{Script=Han}/gu);
  return m ? m.length : 0;
}

function extractBalancedElement(html, openTagRegex) {
  const re = new RegExp(openTagRegex.source, openTagRegex.flags.replace('g', ''));
  const m = re.exec(html);
  if (!m) return null;
  const startIdx = m.index;
  const tagNameMatch = m[0].match(/^<([a-zA-Z0-9-]+)/);
  const tagName = tagNameMatch ? tagNameMatch[1].toLowerCase() : 'div';
  const tagTokenRe = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
  tagTokenRe.lastIndex = startIdx;
  let depth = 0;
  let match;
  while ((match = tagTokenRe.exec(html)) !== null) {
    if (match[0].startsWith('</')) {
      depth--;
      if (depth === 0) return html.slice(startIdx, match.index + match[0].length);
    } else if (!match[0].endsWith('/>')) {
      depth++;
    }
  }
  return html.slice(startIdx);
}

function stripBalancedByPattern(html, openTagRegex) {
  let work = html;
  let guard = 0;
  while (guard < 500) {
    const block = extractBalancedElement(work, openTagRegex);
    if (!block) break;
    work = work.replace(block, ' ');
    guard++;
  }
  return work;
}

function stripNonProseBlocks(fragment) {
  let s = fragment;
  s = stripBalancedByPattern(s, /<(?:div|section|aside|article)\b[^>]*class="[^"]*\bga-(?:card|observatory|related-box)\b[^"]*"[^>]*>/i);
  s = stripBalancedByPattern(s, /<(?:div|section|aside|article|p|li|blockquote|span|ul|ol)\b[^>]*\bhidden(?:\s*=\s*["'][^"']*["'])?(?=[\s>])[^>]*>/i);
  s = stripBalancedByPattern(s, /<(?:div|section|aside|article|p|li|blockquote|span|ul|ol)\b[^>]*\baria-hidden\s*=\s*["']true["'][^>]*>/i);
  s = stripBalancedByPattern(s, /<(?:div|section|aside|article|p|li|blockquote|span|ul|ol)\b[^>]*\bstyle\s*=\s*["'][^"']*display\s*:\s*none[^"']*["'][^>]*>/i);

  const blockPatterns = [
    /<script\b[\s\S]*?<\/script>/gi,
    /<style\b[\s\S]*?<\/style>/gi,
    /<noscript\b[\s\S]*?<\/noscript>/gi,
    /<table\b[\s\S]*?<\/table>/gi,
    /<pre\b[\s\S]*?<\/pre>/gi,
    /<code\b[\s\S]*?<\/code>/gi,
    /<button\b[\s\S]*?<\/button>/gi,
    /<svg\b[\s\S]*?<\/svg>/gi,
    /<nav\b[\s\S]*?<\/nav>/gi,
    /<header\b[\s\S]*?<\/header>/gi,
    /<footer\b[\s\S]*?<\/footer>/gi,
    /<h[1-6]\b[\s\S]*?<\/h[1-6]>/gi,
  ];
  for (const re of blockPatterns) {
    s = s.replace(re, ' ');
  }
  return s;
}

export function extractPageProse(html) {
  let containerType = 'none';
  let body = extractBalancedElement(html, /<div\b[^>]*\bdata-pillar-body\b[^>]*>/i);
  if (body) containerType = 'div[data-pillar-body]';
  if (!body) {
    body = extractBalancedElement(html, /<div\b[^>]*\bdata-topic-content\b[^>]*>/i);
    if (body) containerType = 'div[data-topic-content]';
  }
  if (!body) {
    body = extractBalancedElement(html, /<div\b[^>]*\bdata-content-body\b[^>]*>/i);
    if (body) containerType = 'div[data-content-body]';
  }
  if (!body) {
    body = extractBalancedElement(html, /<div\b[^>]*class="[^"]*\bvp-doc\b[^"]*"[^>]*>/i);
    if (body) containerType = 'div.vp-doc';
  }
  if (!body) {
    body = extractBalancedElement(html, /<main\b[^>]*>/i) || '';
    if (body) containerType = 'main';
  }

  let work = stripBalancedByPattern(body, /<(?:div|section|aside|article)\b[^>]*class="[^"]*\bga-(?:card|observatory|related-box)\b[^"]*"[^>]*>/i);
  work = stripBalancedByPattern(work, /<(?:div|section|aside|article|ul|ol)\b[^>]*\bhidden(?:\s*=\s*["'][^"']*["'])?(?=[\s>])[^>]*>/i);
  work = stripBalancedByPattern(work, /<(?:div|section|aside|article|ul|ol)\b[^>]*\baria-hidden\s*=\s*["']true["'][^>]*>/i);
  work = stripBalancedByPattern(work, /<(?:div|section|aside|article|ul|ol)\b[^>]*\bstyle\s*=\s*["'][^"']*display\s*:\s*none[^"']*["'][^>]*>/i);

  const h2Split = work.split(/(<h2\b[\s\S]*?<\/h2>)/i);
  const seen = new Set();
  const chapters = [];
  const paragraphs = [];
  let currentHeading = '导语与核心结论';
  let rawHan = 0;
  let effectiveHan = 0;
  let duplicateCount = 0;

  for (const part of h2Split) {
    const h2m = part.match(/^<h2\b[^>]*>([\s\S]*?)<\/h2>$/i);
    if (h2m) {
      currentHeading = stripTags(h2m[1]);
    } else {
      const cleaned = stripNonProseBlocks(part);
      const proseMatches = [...cleaned.matchAll(/<(p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
      let secEff = 0;
      for (const pm of proseMatches) {
        const inner = stripTags(pm[2]);
        if (!inner) continue;
        const h = countHan(inner);
        rawHan += h;
        if (seen.has(inner)) {
          duplicateCount++;
        } else {
          seen.add(inner);
          effectiveHan += h;
          secEff += h;
          paragraphs.push(inner);
        }
      }
      if (secEff > 0 || currentHeading !== '导语与核心结论') {
        chapters.push({ heading: currentHeading, effectiveHan: secEff });
      }
    }
  }

  return {
    containerType,
    rawHan,
    effectiveHan,
    duplicateCount,
    chapters,
    hanTextOnly: paragraphs.join('').replace(/[^\p{Script=Han}]/gu, ''),
  };
}

function classifyPage(url) {
  if (url === '/') return 'home';
  if (url.startsWith('/reports/')) return 'report';
  if (url === '/search/') return 'tool';
  if (url === '/tools/' || url === '/compare/') return 'tool-hub';
  if (url.startsWith('/brands/') && url !== '/brands/') return 'brand-entity';
  if (url.startsWith('/clients/') && url !== '/clients/') return 'secondary-client';
  if (url === '/reviews/guangsuyun-deep-review/' || url === '/guides/beginner-buying-guide/' || url === '/reviews/speedtest-batch-2026-08-11/' || url === '/guides/subscription-setup/') {
    return 'secondary-hub';
  }
  if (url === '/compare/gsy-vs-muguang/' || url === '/reviews/gsy-99-vs-147/') return 'third-level';
  return 'pillar-hub';
}

function inferDepthPolicy(url, pageType) {
  if (PROTECTED_10K_URLS.includes(url)) {
    return { policy: 'strict-10k-completed', minHan: MIN_HAN_CHARS, owner: pageType };
  }
  if (PENDING_PILLAR_URLS.has(url)) {
    return { policy: 'pending-pillar-10k', minHan: MIN_HAN_CHARS, owner: 'level-1-pillar-backlog' };
  }
  if (PENDING_SECONDARY_URLS.has(url)) {
    return { policy: 'pending-secondary-10k', minHan: MIN_HAN_CHARS, owner: 'level-2-hub-backlog' };
  }
  if (EXEMPT_DEPTH_URLS.has(url)) {
    return { policy: 'exempt-functional-hub', minHan: 0, owner: 'exempt' };
  }
  if (pageType === 'brand-entity') {
    return { policy: 'brand-entity-database-driven', minHan: 0, owner: 'entity-archive' };
  }
  if (pageType === 'report') {
    return { policy: 'noindex-engineering-report', minHan: 0, owner: 'qa-report' };
  }
  return { policy: 'standard', minHan: 0, owner: 'site' };
}

function extractMetaAndIds(html) {
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const canonMatch = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  const robotsMatch = html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i);
  const hasJsonLd = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>/i.test(html);
  const ids = new Set();
  for (const m of html.matchAll(/\b(?:id|name)\s*=\s*["']([^"']+)["']/gi)) {
    ids.add(m[1]);
    try {
      ids.add(decodeURIComponent(m[1]));
    } catch {
      // ignore malformed URI sequence
    }
  }
  return {
    title: stripTags(titleMatch ? titleMatch[1] : ''),
    h1: stripTags(h1Match ? h1Match[1] : ''),
    canonical: canonMatch ? canonMatch[1] : '',
    robots: robotsMatch ? robotsMatch[1] : 'index, follow',
    hasJsonLd,
    ids,
  };
}

function stripAllByTag(html, tag) {
  return stripBalancedByPattern(html, new RegExp(`<${tag}\\b[^>]*>`, 'i'));
}

function resolveInternalPath(rawHref, baseUrl) {
  const [withoutHash, fragment = ''] = rawHref.split('#');
  const cleanPathOnly = withoutHash.split('?')[0];
  let resolved = cleanPathOnly;
  if (!cleanPathOnly && rawHref.startsWith('#')) {
    resolved = baseUrl;
  } else if (cleanPathOnly.startsWith('./') || cleanPathOnly.startsWith('../') || (!cleanPathOnly.startsWith('/') && cleanPathOnly.length > 0)) {
    const u = new URL(cleanPathOnly, `https://haoyongjichang.biz${baseUrl}`);
    resolved = u.pathname;
  }
  return { resolved, fragment };
}

function classifyPlacementRegions(html) {
  const regions = [];
  const nav = extractBalancedElement(html, /<header\b[^>]*class="[^"]*\bVPNav\b[^"]*"[^>]*>/i) || extractBalancedElement(html, /<header\b[^>]*>/i);
  const sidebar = extractBalancedElement(html, /<aside\b[^>]*class="[^"]*\bVPSidebar\b[^"]*"[^>]*>/i);
  const breadcrumb = extractBalancedElement(html, /<nav\b[^>]*class="[^"]*\bga-breadcrumb-bar\b[^"]*"[^>]*>/i);
  const related = extractBalancedElement(html, /<aside\b[^>]*class="[^"]*\bga-related-box\b[^"]*"[^>]*>/i);
  const footer = extractBalancedElement(html, /<footer\b[^>]*class="[^"]*\bga-footer\b[^"]*"[^>]*>/i) || extractBalancedElement(html, /<footer\b[^>]*>/i);

  const mainRaw = extractBalancedElement(html, /<div\b[^>]*class="[^"]*\bvp-doc\b[^"]*"[^>]*>/i) || extractBalancedElement(html, /<main\b[^>]*>/i) || '';
  let bodyClean = mainRaw;
  if (breadcrumb) bodyClean = bodyClean.replace(breadcrumb, ' ');
  if (related) bodyClean = bodyClean.replace(related, ' ');
  bodyClean = stripAllByTag(bodyClean, 'nav');

  if (nav) regions.push(['nav', nav]);
  if (sidebar) regions.push(['sidebar', sidebar]);
  if (breadcrumb) regions.push(['breadcrumb', breadcrumb]);
  if (related) regions.push(['related', related]);
  if (footer) regions.push(['footer', footer]);
  regions.push(['body', bodyClean]);
  return regions;
}

function getHan3Grams(hanText) {
  const grams = new Set();
  if (!hanText || hanText.length < 3) return grams;
  // Cap to first 12,000 Han chars for fast comparison while preserving full structural fingerprint
  const capped = hanText.slice(0, 12000);
  for (let i = 0; i <= capped.length - 3; i++) {
    grams.add(capped.slice(i, i + 3));
  }
  return grams;
}

function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const g of smaller) {
    if (larger.has(g)) inter++;
  }
  return inter / (setA.size + setB.size - inter);
}

export function auditSiteSnapshot(pagesMap) {
  // pagesMap: Map<url, { html, sourceFile }>
  const validUrls = new Set([...pagesMap.keys()].filter((u) => u !== '/404.html'));
  const urlMeta = new Map();
  const proseMap = new Map();

  for (const [url, { html }] of pagesMap) {
    if (url === '/404.html') continue;
    urlMeta.set(url, extractMetaAndIds(html));
    proseMap.set(url, extractPageProse(html));
  }

  const edges = [];
  const brokenInternalLinks = [];
  const nonCanonicalLinks = [];
  const invalidFragmentLinks = [];
  const missingAffiliateRel = [];

  const fullAdj = new Map([...validUrls].map((u) => [u, new Set()]));
  const totalInboundSources = new Map([...validUrls].map((u) => [u, new Set()]));
  const totalInboundCount = new Map([...validUrls].map((u) => [u, 0]));
  const bodyInboundSources = new Map([...validUrls].map((u) => [u, new Set()]));
  const outboundTargets = new Map([...validUrls].map((u) => [u, new Set()]));

  for (const [srcUrl, { html, sourceFile }] of pagesMap) {
    if (srcUrl === '/404.html') continue;
    const regions = classifyPlacementRegions(html);
    for (const [placement, chunk] of regions) {
      const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = aRe.exec(chunk)) !== null) {
        const attrs = m[1];
        const anchorText = stripTags(m[2]) || '(image/icon)';
        const hrefMatch = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i);
        if (!hrefMatch) continue;
        const rawHref = decodeEntities(hrefMatch[1]);
        const relMatch = attrs.match(/\brel\s*=\s*["']([^"']+)["']/i);
        const rel = relMatch ? relMatch[1].toLowerCase() : '';

        if (rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) continue;

        if (/^https?:\/\//i.test(rawHref)) {
          const isOwnDomain = rawHref.startsWith('https://haoyongjichang.biz');
          if (!isOwnDomain) {
            const isAff = /vipaff|twilightaff|code=|invite=|aff/i.test(rawHref);
            let status = 'external';
            if (isAff) {
              const tokens = new Set(rel.split(/\s+/).filter(Boolean));
              const okRel = tokens.has('nofollow') && tokens.has('sponsored') && tokens.has('noopener');
              status = okRel ? 'affiliate-ok' : 'affiliate-missing-rel';
              if (!okRel) missingAffiliateRel.push({ srcUrl, rawHref, rel, placement });
            }
            edges.push({
              sourceUrl: srcUrl,
              targetUrl: rawHref,
              rawHref,
              resolvedUrl: rawHref,
              fragment: '',
              anchorText,
              linkType: isAff ? 'affiliate' : 'external',
              placement,
              rel,
              status,
              sourceFile,
            });
            continue;
          }
          // Internal absolute link to own domain
          const uObj = new URL(rawHref);
          const cleanOwn = uObj.pathname;
          const fragOwn = uObj.hash ? uObj.hash.slice(1) : '';
          let normOwn = cleanOwn;
          if (!validUrls.has(normOwn) && validUrls.has(normOwn + '/')) normOwn += '/';
          if (validUrls.has(normOwn)) {
            if (normOwn !== srcUrl) {
              fullAdj.get(srcUrl).add(normOwn);
              totalInboundSources.get(normOwn).add(srcUrl);
              totalInboundCount.set(normOwn, totalInboundCount.get(normOwn) + 1);
              outboundTargets.get(srcUrl).add(normOwn);
              if (placement === 'body' || placement === 'related') bodyInboundSources.get(normOwn).add(srcUrl);
            }
          }
          continue;
        }

        // Ignore static media assets
        const preClean = rawHref.split('#')[0].split('?')[0];
        if (
          preClean.startsWith('/evidence/') ||
          /\.(?:webp|png|jpe?g|svg|xml|pdf|css|js|ico)$/i.test(preClean)
        ) {
          continue;
        }

        const { resolved, fragment } = resolveInternalPath(rawHref, srcUrl);
        let normTarget = resolved;
        let status = 'ok';

        if (!validUrls.has(normTarget)) {
          if (validUrls.has(normTarget + '/')) {
            status = 'non-canonical';
            normTarget = normTarget + '/';
            nonCanonicalLinks.push({ srcUrl, rawHref, expected: normTarget, placement });
          } else {
            status = 'broken';
            brokenInternalLinks.push({ srcUrl, rawHref, resolved, placement, anchorText });
          }
        }

        if (status !== 'broken' && fragment) {
          const targetIds = urlMeta.get(normTarget)?.ids;
          if (targetIds && !targetIds.has(fragment)) {
            let decodedFrag = fragment;
            try {
              decodedFrag = decodeURIComponent(fragment);
            } catch {
              // ignore
            }
            if (!targetIds.has(decodedFrag)) {
              status = 'invalid-fragment';
              invalidFragmentLinks.push({ srcUrl, targetUrl: normTarget, fragment, rawHref, placement });
            }
          }
        }

        if (validUrls.has(normTarget) && normTarget !== srcUrl) {
          fullAdj.get(srcUrl).add(normTarget);
          totalInboundSources.get(normTarget).add(srcUrl);
          totalInboundCount.set(normTarget, totalInboundCount.get(normTarget) + 1);
          outboundTargets.get(srcUrl).add(normTarget);
          if (placement === 'body' || placement === 'related') {
            bodyInboundSources.get(normTarget).add(srcUrl);
          }
        }

        edges.push({
          sourceUrl: srcUrl,
          targetUrl: normTarget,
          rawHref,
          resolvedUrl: normTarget,
          fragment,
          anchorText,
          linkType: 'internal',
          placement,
          rel,
          status,
          sourceFile,
        });
      }
    }
  }

  // BFS from '/'
  const depth = new Map([['/', 0]]);
  const queue = ['/'];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const nxt of fullAdj.get(cur) || []) {
      if (!depth.has(nxt)) {
        depth.set(nxt, depth.get(cur) + 1);
        queue.push(nxt);
      }
    }
  }

  const reachableDepths = [...depth.values()].filter((d) => d > 0).sort((a, b) => a - b);
  const medianDepth = reachableDepths.length ? reachableDepths[Math.floor(reachableDepths.length / 2)] : null;
  const p90Depth = reachableDepths.length ? reachableDepths[Math.floor(reachableDepths.length * 0.9)] : null;

  const orphanPages = [];
  const unreachablePages = [];
  const bodyOrphanPages = [];

  for (const url of validUrls) {
    if (url === '/') continue;
    const inCount = totalInboundSources.get(url).size;
    const bodyInCount = bodyInboundSources.get(url).size;
    if (inCount === 0) orphanPages.push(url);
    if (!depth.has(url)) unreachablePages.push(url);
    if (bodyInCount === 0) bodyOrphanPages.push(url);
  }

  // Duplicate H1/Title & 3-gram similarity candidates (between editorial content pages)
  const titleMap = new Map();
  const h1Map = new Map();
  for (const [url, meta] of urlMeta) {
    if (meta.title) {
      if (!titleMap.has(meta.title)) titleMap.set(meta.title, []);
      titleMap.get(meta.title).push(url);
    }
    if (meta.h1) {
      if (!h1Map.has(meta.h1)) h1Map.set(meta.h1, []);
      h1Map.get(meta.h1).push(url);
    }
  }
  const duplicateTitles = [...titleMap.entries()].filter(([, list]) => list.length > 1);
  const duplicateH1s = [...h1Map.entries()].filter(([, list]) => list.length > 1);

  const editorialUrls = [...validUrls].filter((u) => {
    const pt = classifyPage(u);
    return pt !== 'brand-entity' && pt !== 'report' && (proseMap.get(u)?.effectiveHan || 0) >= 200;
  });
  const gramCache = new Map(editorialUrls.map((u) => [u, getHan3Grams(proseMap.get(u).hanTextOnly)]));
  const similarityCandidates = [];
  for (let i = 0; i < editorialUrls.length; i++) {
    for (let j = i + 1; j < editorialUrls.length; j++) {
      const a = editorialUrls[i];
      const b = editorialUrls[j];
      const sim = jaccardSimilarity(gramCache.get(a), gramCache.get(b));
      if (sim >= 0.25) {
        similarityCandidates.push({
          urlA: a,
          urlB: b,
          jaccard3Gram: Number(sim.toFixed(4)),
          hanA: proseMap.get(a).effectiveHan,
          hanB: proseMap.get(b).effectiveHan,
        });
      }
    }
  }
  similarityCandidates.sort((x, y) => y.jaccard3Gram - x.jaccard3Gram);

  return {
    validUrls,
    urlMeta,
    proseMap,
    edges,
    brokenInternalLinks,
    nonCanonicalLinks,
    invalidFragmentLinks,
    missingAffiliateRel,
    orphanPages: orphanPages.sort(),
    unreachablePages: unreachablePages.sort(),
    bodyOrphanPages: bodyOrphanPages.sort(),
    depth,
    medianDepth,
    p90Depth,
    totalInboundSources,
    totalInboundCount,
    bodyInboundSources,
    outboundTargets,
    duplicateTitles,
    duplicateH1s,
    similarityCandidates,
  };
}

function loadJsonSafe(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function parseCsvSimple(csvPath) {
  if (!fs.existsSync(csvPath)) return [];
  const lines = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',');
  return lines.slice(1).map((line) => {
    const vals = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQ = !inQ;
      } else if (ch === ',' && !inQ) {
        vals.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    vals.push(cur);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h.trim()] = (vals[idx] ?? '').trim();
    });
    return obj;
  });
}

function runSelfTests() {
  const longText = '网络专线实测样本汉字测试段落'.repeat(775); // 13 * 775 = 10075 Han
  const pagesMap = new Map([
    [
      '/',
      {
        sourceFile: 'index.html',
        html: `<!doctype html><html><head><title>首页</title><link rel="canonical" href="https://haoyongjichang.biz/"></head><body>
          <header class="VPNav"><a href="/recommend/">推荐</a></header>
          <main><div class="vp-doc"><a href="/recommend/#sec1">查看推荐</a><a href="/missing-page/">坏链</a></div></main>
        </body></html>`,
      },
    ],
    [
      '/recommend/',
      {
        sourceFile: 'recommend/index.html',
        html: `<!doctype html><html><head><title>机场推荐</title><link rel="canonical" href="https://haoyongjichang.biz/recommend/"></head><body>
          <main><div class="vp-doc"><h1 id="sec1">推荐</h1><div data-pillar-body>
            <p>${longText}</p>
            <p>完全重复一段测试汉字</p>
            <p>完全重复一段测试汉字</p>
            <div hidden><p>隐藏十个字应该忽略</p></div>
            <div class="ga-card"><p>卡片十个字应该忽略</p></div>
            <a href="/pricing">缺少尾斜杠</a>
            <a href="/pricing/#nope">坏锚点</a>
            <a href="https://sahude.gsyvipaff.com/#/?code=keqgvT5Y" rel="noopener">缺少sponsored</a>
          </div></div></main>
        </body></html>`,
      },
    ],
    [
      '/pricing/',
      {
        sourceFile: 'pricing/index.html',
        html: `<!doctype html><html><head><title>套餐价格</title><link rel="canonical" href="https://haoyongjichang.biz/pricing/"></head><body>
          <main><div class="vp-doc"><h1 id="top">价格</h1><div data-pillar-body><p>${longText}</p></div></div></main>
        </body></html>`,
      },
    ],
    [
      '/orphan/',
      {
        sourceFile: 'orphan/index.html',
        html: `<!doctype html><html><head><title>孤立页</title><link rel="canonical" href="https://haoyongjichang.biz/orphan/"></head><body>
          <main><div class="vp-doc"><h1>孤立页</h1><p>没有入链的正文测试</p></div></main>
        </body></html>`,
      },
    ],
  ]);

  const res = auditSiteSnapshot(pagesMap);
  const recProse = res.proseMap.get('/recommend/');
  const checks = [
    ['1. Pillar container >= 10000 & hidden/card excluded', recProse.containerType === 'div[data-pillar-body]' && recProse.effectiveHan === 10860 && recProse.duplicateCount === 1],
    ['2. Broken internal link detected', res.brokenInternalLinks.length === 1 && res.brokenInternalLinks[0].rawHref === '/missing-page/'],
    ['3. Non-canonical link detected (/pricing -> /pricing/)', res.nonCanonicalLinks.length === 1 && res.nonCanonicalLinks[0].expected === '/pricing/'],
    ['4. Invalid fragment anchor detected (#nope)', res.invalidFragmentLinks.length === 1 && res.invalidFragmentLinks[0].fragment === 'nope'],
    ['5. Missing affiliate rel (nofollow sponsored noopener) flagged', res.missingAffiliateRel.length === 1],
    ['6. Orphan & unreachable page detected via BFS (/orphan/)', res.orphanPages.includes('/orphan/') && res.unreachablePages.includes('/orphan/')],
    ['7. High 3-gram similarity candidate flagged between identical texts', res.similarityCandidates.length === 1 && res.similarityCandidates[0].jaccard3Gram >= 0.5],
  ];

  let failCount = 0;
  for (const [name, ok] of checks) {
    console.log(`[SELF-TEST] ${ok ? 'PASS' : 'FAIL'} - ${name}`);
    if (!ok) failCount++;
  }
  if (failCount > 0) {
    console.error(`Self-test failures: ${failCount}/${checks.length}`);
    process.exit(1);
  }
  console.log(`All ${checks.length} joint content-link self-tests passed.`);
}

function writeReportsAndEvaluate(audit, baseline, saveBaseline) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const nowIso = new Date().toISOString();
  const sortedUrls = [...audit.validUrls].sort();

  // 1. site-url-inventory.csv
  const urlInvHeader =
    'pageId,sourceFile,actualUrl,canonicalUrl,pageType,title,h1,robots,hasJsonLd,crawlDepth,totalInboundUnique,bodyInboundUnique,outboundUnique,effectiveHan,containerType,depthPolicy,depthStatus';
  const urlInvRows = sortedUrls.map((url, idx) => {
    const meta = audit.urlMeta.get(url);
    const prose = audit.proseMap.get(url);
    const pageType = classifyPage(url);
    const dp = inferDepthPolicy(url, pageType);
    const dStatus =
      dp.minHan > 0
        ? prose.effectiveHan >= dp.minHan
          ? 'passed'
          : dp.policy.startsWith('pending')
            ? 'historical-backlog'
            : 'regression-fail'
        : dp.policy;
    return [
      `page-${String(idx + 1).padStart(3, '0')}`,
      meta.sourceFile || htmlPathGuess(url),
      url,
      meta.canonical,
      pageType,
      meta.title,
      meta.h1,
      meta.robots,
      meta.hasJsonLd,
      audit.depth.has(url) ? audit.depth.get(url) : 'unreachable',
      audit.totalInboundSources.get(url).size,
      audit.bodyInboundSources.get(url).size,
      audit.outboundTargets.get(url).size,
      prose.effectiveHan,
      prose.containerType,
      dp.policy,
      dStatus,
    ]
      .map(escapeCsv)
      .join(',');
  });
  fs.writeFileSync(path.join(REPORTS_DIR, 'site-url-inventory.csv'), [urlInvHeader, ...urlInvRows].join('\n') + '\n', 'utf8');

  // 2. internal-link-edges.csv
  const edgeHeader = 'sourceUrl,targetUrl,rawHref,resolvedUrl,fragment,anchorText,linkType,placement,rel,status,sourceFile';
  const edgeRows = audit.edges.map((e) =>
    [e.sourceUrl, e.targetUrl, e.rawHref, e.resolvedUrl, e.fragment, e.anchorText, e.linkType, e.placement, e.rel, e.status, e.sourceFile]
      .map(escapeCsv)
      .join(','),
  );
  fs.writeFileSync(path.join(REPORTS_DIR, 'internal-link-edges.csv'), [edgeHeader, ...edgeRows].join('\n') + '\n', 'utf8');

  // 3. site-content-depth-audit.csv
  const depthHeader = 'actualUrl,pageType,containerType,baselineHan,effectiveHan,rawHan,duplicateCount,minimumHan,hanDeficit,depthPolicy,depthStatus,repairOwner';
  const regressions = [];
  const depthRows = sortedUrls.map((url) => {
    const prose = audit.proseMap.get(url);
    const pageType = classifyPage(url);
    const dp = inferDepthPolicy(url, pageType);
    const baseHan = baseline?.pages?.[url]?.effectiveHan ?? prose.effectiveHan;
    const deficit = dp.minHan > 0 ? Math.max(0, dp.minHan - prose.effectiveHan) : 0;
    let dStatus = dp.minHan > 0 ? (prose.effectiveHan >= dp.minHan ? 'passed' : dp.policy.startsWith('pending') ? 'pending-backlog' : 'fail') : 'exempt';
    if (PROTECTED_10K_URLS.includes(url) && (prose.effectiveHan < MIN_HAN_CHARS || prose.effectiveHan < baseHan)) {
      dStatus = 'REGRESSION';
      regressions.push({ url, baselineHan: baseHan, currentHan: prose.effectiveHan, minHan: MIN_HAN_CHARS });
    }
    return [
      url,
      pageType,
      prose.containerType,
      baseHan,
      prose.effectiveHan,
      prose.rawHan,
      prose.duplicateCount,
      dp.minHan,
      deficit,
      dp.policy,
      dStatus,
      dp.owner,
    ]
      .map(escapeCsv)
      .join(',');
  });
  fs.writeFileSync(path.join(REPORTS_DIR, 'site-content-depth-audit.csv'), [depthHeader, ...depthRows].join('\n') + '\n', 'utf8');

  // 4. keyword-ownership.csv
  const kwRows = parseCsvSimple(path.join(RESEARCH_DIR, 'keyword-map.csv'));
  const kwHeader = 'keywordId,primaryKeyword,secondaryKeywords,searchIntent,targetUrl,canonicalExists,priority,ownershipStatus,parentHub,entityId,lastChecked';
  const kwOutRows = kwRows.map((row, idx) => {
    const exists = audit.validUrls.has(row.targetUrl);
    return [
      `kw-${String(idx + 1).padStart(3, '0')}`,
      row.primaryKeyword,
      row.secondaryKeywords,
      row.searchIntent,
      row.targetUrl,
      exists,
      row.priority,
      exists ? (row.publishStatus === 'published' ? 'locked-owner' : 'planned') : 'missing-target',
      row.parentHub,
      row.entityId,
      row.lastChecked,
    ]
      .map(escapeCsv)
      .join(',');
  });
  fs.writeFileSync(path.join(REPORTS_DIR, 'keyword-ownership.csv'), [kwHeader, ...kwOutRows].join('\n') + '\n', 'utf8');

  // Build snapshot object
  const snapshot = {
    capturedAt: nowIso,
    totalNon404Pages: sortedUrls.length,
    totalEdgeCount: audit.edges.length,
    brokenInternalLinksCount: audit.brokenInternalLinks.length,
    nonCanonicalLinksCount: audit.nonCanonicalLinks.length,
    invalidFragmentLinksCount: audit.invalidFragmentLinks.length,
    missingAffiliateRelCount: audit.missingAffiliateRel.length,
    orphanPagesCount: audit.orphanPages.length,
    unreachablePagesCount: audit.unreachablePages.length,
    bodyOrphanPagesCount: audit.bodyOrphanPages.length,
    medianDepth: audit.medianDepth,
    p90Depth: audit.p90Depth,
    duplicateTitlesCount: audit.duplicateTitles.length,
    duplicateH1sCount: audit.duplicateH1s.length,
    brokenInternalLinks: audit.brokenInternalLinks,
    unreachablePages: audit.unreachablePages,
    bodyOrphanPages: audit.bodyOrphanPages,
    pages: Object.fromEntries(
      sortedUrls.map((u) => [
        u,
        {
          effectiveHan: audit.proseMap.get(u).effectiveHan,
          rawHan: audit.proseMap.get(u).rawHan,
          inbound: audit.totalInboundSources.get(u).size,
          bodyInbound: audit.bodyInboundSources.get(u).size,
          depth: audit.depth.get(u) ?? null,
        },
      ]),
    ),
  };

  if (saveBaseline) {
    fs.writeFileSync(BASELINE_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
    console.log(`Saved pre-upgrade baseline to ${path.relative(process.cwd(), BASELINE_PATH)}`);
  }

  const baseSnap = saveBaseline ? snapshot : baseline;

  // 5. orphan-and-depth-audit.md
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'orphan-and-depth-audit.md'),
    [
      '# 孤立页面与点击深度审计报告',
      '',
      `- 审计时间：${nowIso}`,
      `- 非 404 页面总数：**${sortedUrls.length}**（基线：${baseSnap?.totalNon404Pages ?? 'N/A'}）`,
      `- 首页可达点击深度：中位数 **${audit.medianDepth}**，P90 **${audit.p90Depth}**`,
      `- 全站孤立页（0 内部入链）：**${audit.orphanPages.length}**（基线：${baseSnap?.orphanPagesCount ?? 'N/A'}）`,
      `- 首页 BFS 不可达页：**${audit.unreachablePages.length}**（基线：${baseSnap?.unreachablePagesCount ?? 'N/A'}）`,
      `- 正文/关联区 0 入链页（不含 /）：**${audit.bodyOrphanPages.length}**（基线：${baseSnap?.bodyOrphanPagesCount ?? 'N/A'}）`,
      '',
      '## 不可达或全站孤立页明细',
      audit.unreachablePages.length === 0 ? '- 无（0 个不可达或全站孤立页）。' : audit.unreachablePages.map((u) => `- ${u}`).join('\n'),
      '',
      '## 正文/关联组件 0 入链页明细（不含首页 /）',
      audit.bodyOrphanPages.length === 0 ? '- 无。' : audit.bodyOrphanPages.map((u) => `- ${u}`).join('\n'),
      '',
    ].join('\n'),
    'utf8',
  );

  // 6. internal-link-quality.md
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'internal-link-quality.md'),
    [
      '# 全站内部链接质量与规范性审计报告',
      '',
      `- 审计时间：${nowIso}`,
      `- 扫描链接边总计：**${audit.edges.length}**`,
      `- 失效内部链接数（404）：**${audit.brokenInternalLinks.length}**（基线：${baseSnap?.brokenInternalLinksCount ?? 'N/A'}）`,
      `- 非规范内部链接（缺少尾斜杠）：**${audit.nonCanonicalLinks.length}**（基线：${baseSnap?.nonCanonicalLinksCount ?? 'N/A'}）`,
      `- 无效锚点链接（#fragment 找不到匹配 ID）：**${audit.invalidFragmentLinks.length}**（基线：${baseSnap?.invalidFragmentLinksCount ?? 'N/A'}）`,
      `- 推广链接缺少 \`nofollow sponsored noopener\`：**${audit.missingAffiliateRel.length}**`,
      '',
      '## 失效内部链接明细',
      audit.brokenInternalLinks.length === 0
        ? '- 无失效内部链接。'
        : audit.brokenInternalLinks.map((x) => `- \`${x.srcUrl}\` -> \`${x.rawHref}\` (${x.placement}, text: "${x.anchorText}")`).join('\n'),
      '',
      '## 无效锚点候选明细',
      audit.invalidFragmentLinks.length === 0
        ? '- 无无效锚点。'
        : audit.invalidFragmentLinks.slice(0, 30).map((x) => `- \`${x.srcUrl}\` -> \`${x.rawHref}\` (${x.placement})`).join('\n'),
      '',
    ].join('\n'),
    'utf8',
  );

  // 7. keyword-cannibalization-audit.md
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'keyword-cannibalization-audit.md'),
    [
      '# 关键词归属与内容重复候选审计报告',
      '',
      `- 审计时间：${nowIso}`,
      `- 重复 Title 组数：**${audit.duplicateTitles.length}**`,
      `- 重复 H1 组数：**${audit.duplicateH1s.length}**`,
      `- 中文正文 3-gram Jaccard >= 0.25 候选对：**${audit.similarityCandidates.length}**`,
      '',
      '## 高相似正文候选对说明（仅作人工核对预警）',
      audit.similarityCandidates.length === 0
        ? '- 所有非模板独立正文页面之间 3-gram Jaccard 相似度均低于 0.25，未发现互代型关键词内耗重复文章。'
        : audit.similarityCandidates
            .slice(0, 20)
            .map(
              (c) =>
                `- \`${c.urlA}\` (${c.hanA} 字) vs \`${c.urlB}\` (${c.hanB} 字) => Jaccard=${c.jaccard3Gram}（结论：A 类保留独立页面或仅共享客观参数数据）`,
            )
            .join('\n'),
      '',
    ].join('\n'),
    'utf8',
  );

  // 8. content-regression-audit.md
  fs.writeFileSync(
    path.join(REPORTS_DIR, 'content-regression-audit.md'),
    [
      '# 万字级正文与章节保护回归对比报告',
      '',
      `- 审计时间：${nowIso}`,
      `- 受保护已完成 10,000+ 汉字核心页数：**${PROTECTED_10K_URLS.length}**`,
      `- 正文回归数量：**${regressions.length}**`,
      '',
      '| 规范 URL | 页面层级 | 容器选择器 | 升级前汉字 | 当前有效汉字 | 重复段落 | 章节数 | 保护状态 |',
      '|---|---|---|---:|---:|---:|---:|---|',
      ...PROTECTED_10K_URLS.map((u) => {
        const p = audit.proseMap.get(u);
        const before = baseSnap?.pages?.[u]?.effectiveHan ?? p?.effectiveHan ?? 0;
        const ok = p && p.effectiveHan >= MIN_HAN_CHARS && p.effectiveHan >= before;
        return `| \`${u}\` | ${classifyPage(u)} | \`${p?.containerType ?? 'missing'}\` | ${before} | **${p?.effectiveHan ?? 0}** | ${p?.duplicateCount ?? 0} | ${p?.chapters?.length ?? 0} | ${ok ? 'PASS' : 'FAIL'} |`;
      }),
      '',
      '## 历史待补写队列归属说明（不混入本轮内链失败）',
      `- 待补写一级专题：**${PENDING_PILLAR_URLS.size}** 个（由一级专题 V5.0 队列承接）`,
      `- 待补写二级专题/客户端指南：**${PENDING_SECONDARY_URLS.size}** 个（由二级专题 V5.0 队列承接）`,
      '- 待补写三级长尾选题：**12** 篇（仅在 `reports/third-level-upgrade-progress.json` 登记为 `planned`，未生成空白页）',
      '',
    ].join('\n'),
    'utf8',
  );

  // 9. topic-knowledge-coverage.json & 10. content-repair-queue.json
  const pillarProgress = loadJsonSafe(path.join(REPORTS_DIR, 'pillar-upgrade-progress.json'), { pillars: [] });
  const secProgress = loadJsonSafe(path.join(REPORTS_DIR, 'secondary-upgrade-progress.json'), { topics: [] });
  const thirdProgress = loadJsonSafe(path.join(REPORTS_DIR, 'third-level-upgrade-progress.json'), { items: [] });

  fs.writeFileSync(
    path.join(REPORTS_DIR, 'topic-knowledge-coverage.json'),
    JSON.stringify(
      {
        auditedAt: nowIso,
        protected10kCompleted: PROTECTED_10K_URLS.map((u) => ({
          url: u,
          effectiveHan: audit.proseMap.get(u)?.effectiveHan ?? 0,
          chapters: audit.proseMap.get(u)?.chapters?.length ?? 0,
          inboundCount: audit.totalInboundSources.get(u)?.size ?? 0,
          bodyInboundCount: audit.bodyInboundSources.get(u)?.size ?? 0,
        })),
        summary: {
          pillarPassed: PROTECTED_10K_URLS.filter((u) => audit.validUrls.has(u) && classifyPage(u) === 'pillar-hub').length,
          pillarPending: PENDING_PILLAR_URLS.size,
          secondaryPassed: PROTECTED_10K_URLS.filter((u) => classifyPage(u) === 'secondary-hub').length,
          secondaryPending: PENDING_SECONDARY_URLS.size,
          thirdLevelPassed: PROTECTED_10K_URLS.filter((u) => classifyPage(u) === 'third-level').length,
          thirdLevelPlanned: (thirdProgress.items || []).filter((x) => x.status === 'planned').length,
        },
      },
      null,
      2,
    ),
    'utf8',
  );

  fs.writeFileSync(
    path.join(REPORTS_DIR, 'content-repair-queue.json'),
    JSON.stringify(
      {
        auditedAt: nowIso,
        phase4Regressions: regressions,
        level1PillarBacklog: (pillarProgress.pillars || []).filter((p) => PENDING_PILLAR_URLS.has(p.url)).map((p) => ({ url: p.url, priority: p.priority, status: p.status })),
        level2SecondaryBacklog: (secProgress.topics || []).filter((t) => PENDING_SECONDARY_URLS.has(t.url)).map((t) => ({ id: t.id, url: t.url, priority: t.priority, status: t.status })),
        level3TertiaryBacklog: (thirdProgress.items || []).filter((i) => i.status === 'planned').map((i) => ({ id: i.id, url: i.url, priority: i.priority, status: i.status })),
      },
      null,
      2,
    ),
    'utf8',
  );

  // 11. site-quality-gates.json
  const gateA = regressions.length === 0 ? 'pass' : 'fail';
  const gateB = audit.duplicateTitles.length === 0 && audit.duplicateH1s.length === 0 ? 'pass' : 'fail';
  const gateC =
    audit.brokenInternalLinks.length === 0 &&
    audit.nonCanonicalLinks.length === 0 &&
    audit.unreachablePages.length === 0
      ? 'pass'
      : 'fail';
  const gateD = audit.missingAffiliateRel.length === 0 ? 'pass' : 'fail';

  const gatesObj = {
    auditedAt: nowIso,
    gates: {
      A_contentIntegrity: { status: gateA, protectedCount: PROTECTED_10K_URLS.length, regressionsCount: regressions.length },
      B_knowledgeAndIntent: { status: gateB, duplicateTitles: audit.duplicateTitles.length, duplicateH1s: audit.duplicateH1s.length, highSimilarityPairs: audit.similarityCandidates.length },
      C_internalLinksAndGraph: {
        status: gateC,
        brokenInternalLinks: audit.brokenInternalLinks.length,
        nonCanonicalLinks: audit.nonCanonicalLinks.length,
        invalidFragmentLinks: audit.invalidFragmentLinks.length,
        orphanPages: audit.orphanPages.length,
        unreachablePages: audit.unreachablePages.length,
        bodyOrphanPages: audit.bodyOrphanPages.length,
        medianDepth: audit.medianDepth,
        p90Depth: audit.p90Depth,
      },
      D_technicalAndCommercial: {
        status: gateD,
        missingAffiliateRel: audit.missingAffiliateRel.length,
        totalNon404Pages: sortedUrls.length,
      },
    },
    recheckCommands: [
      'npm run build',
      'node scripts/audit-site-content-links.mjs --strict',
      'node scripts/audit-pillar-content.mjs',
      'node scripts/audit-secondary-content.mjs',
      'node scripts/audit-third-level-content.mjs --strict',
    ],
  };
  fs.writeFileSync(path.join(REPORTS_DIR, 'site-quality-gates.json'), JSON.stringify(gatesObj, null, 2), 'utf8');

  return { snapshot, regressions, gatesObj };
}

function htmlPathGuess(url) {
  if (url === '/') return 'index.html';
  return `${url.replace(/^\/+/, '').replace(/\/+$/, '')}/index.html`;
}

if (import.meta.url === `file:///${(process.argv[1] || '').replace(/\\/g, '/')}` || process.argv[1]?.endsWith('audit-site-content-links.mjs')) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    runSelfTests();
    process.exit(0);
  }

  const saveBaseline = args.includes('--save-baseline');
  const strict = args.includes('--strict');
  const files = walkHtml(DIST_DIR);
  if (files.length === 0) {
    console.error('No built HTML files found in docs/.vitepress/dist. Run npm run build first.');
    process.exit(1);
  }

  const pagesMap = new Map();
  for (const f of files) {
    const url = htmlFileToUrl(f);
    pagesMap.set(url, {
      sourceFile: path.relative(DIST_DIR, f).replace(/\\/g, '/'),
      html: fs.readFileSync(f, 'utf8'),
    });
  }

  const audit = auditSiteSnapshot(pagesMap);
  const baseline = loadJsonSafe(BASELINE_PATH, null);
  const { snapshot, regressions, gatesObj } = writeReportsAndEvaluate(audit, baseline, saveBaseline);

  console.log(`Site Pages: ${snapshot.totalNon404Pages} | Edges: ${snapshot.totalEdgeCount}`);
  console.log(`Broken Links: ${snapshot.brokenInternalLinksCount} | Non-Canonical: ${snapshot.nonCanonicalLinksCount} | Invalid Fragments: ${snapshot.invalidFragmentLinksCount}`);
  console.log(`Orphans (All): ${snapshot.orphanPagesCount} | Unreachable (BFS): ${snapshot.unreachablePagesCount} | Body-Only 0-Inbound: ${snapshot.bodyOrphanPagesCount}`);
  console.log(`Depth Median: ${snapshot.medianDepth} | P90: ${snapshot.p90Depth} | Missing Affiliate Rel: ${snapshot.missingAffiliateRelCount}`);
  console.log(`Protected 10k+ Regressions: ${regressions.length} | Gates: A=${gatesObj.gates.A_contentIntegrity.status} B=${gatesObj.gates.B_knowledgeAndIntent.status} C=${gatesObj.gates.C_internalLinksAndGraph.status} D=${gatesObj.gates.D_technicalAndCommercial.status}`);

  if (strict) {
    const failed =
      snapshot.brokenInternalLinksCount > 0 ||
      snapshot.nonCanonicalLinksCount > 0 ||
      snapshot.invalidFragmentLinksCount > 0 ||
      snapshot.unreachablePagesCount > 0 ||
      snapshot.orphanPagesCount > 0 ||
      snapshot.missingAffiliateRelCount > 0 ||
      regressions.length > 0;
    if (failed) {
      console.error('STRICT SITE CONTENT+LINK AUDIT FAILED.');
      process.exit(1);
    }
    console.log('STRICT SITE CONTENT+LINK AUDIT PASSED (0 errors, 0 regressions).');
  }
}
