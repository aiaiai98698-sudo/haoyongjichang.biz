import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const MIN_HAN_CHARS = 10000;

export const SECONDARY_TARGETS = [
  { id: 'sec-01', url: '/reviews/guangsuyun-deep-review/', parent: '/reviews/', priority: 'S', title: '光速云深度评测', keyword: '光速云深度评测' },
  { id: 'sec-02', url: '/guides/beginner-buying-guide/', parent: '/guides/', priority: 'S', title: '新手选购与防踩坑指南', keyword: '新手购买机场指南' },
  { id: 'sec-03', url: '/reviews/speedtest-batch-2026-08-11/', parent: '/reviews/', priority: 'S', title: '2026-08-11 16家测速批次报告', keyword: '机场测速报告2026' },
  { id: 'sec-04', url: '/guides/subscription-setup/', parent: '/guides/', priority: 'A', title: '订阅导入与客户端配置指南', keyword: '机场订阅导入教程' },
  { id: 'sec-05', url: '/clients/clash-verge-rev/', parent: '/clients/', priority: 'A', title: 'Clash Verge Rev 专题指南', keyword: 'Clash Verge Rev下载与使用教程' },
  { id: 'sec-06', url: '/clients/shadowrocket/', parent: '/clients/', priority: 'A', title: 'Shadowrocket 小火箭专题指南', keyword: 'Shadowrocket小火箭使用教程' },
  { id: 'sec-07', url: '/clients/v2rayn/', parent: '/clients/', priority: 'A', title: 'v2rayN 专题指南', keyword: 'v2rayN下载与配置教程' },
  { id: 'sec-08', url: '/clients/v2rayng/', parent: '/clients/', priority: 'A', title: 'v2rayNG 专题指南', keyword: 'v2rayNG安卓配置教程' },
  { id: 'sec-09', url: '/clients/sing-box/', parent: '/clients/', priority: 'A', title: 'sing-box 官方端专题指南', keyword: 'sing-box配置与官方客户端' },
  { id: 'sec-10', url: '/clients/openclash/', parent: '/clients/', priority: 'A', title: 'OpenClash 软路由专题指南', keyword: 'OpenClash软路由配置教程' },
  { id: 'sec-11', url: '/clients/flclash/', parent: '/clients/', priority: 'B', title: 'FlClash 跨平台专题指南', keyword: 'FlClash下载与订阅导入' },
  { id: 'sec-12', url: '/clients/hiddify/', parent: '/clients/', priority: 'B', title: 'Hiddify 专题指南', keyword: 'Hiddify全平台使用教程' },
  { id: 'sec-13', url: '/clients/karing/', parent: '/clients/', priority: 'B', title: 'Karing 专题指南', keyword: 'Karing客户端使用教程' },
  { id: 'sec-14', url: '/clients/stash/', parent: '/clients/', priority: 'B', title: 'Stash 专题指南', keyword: 'Stash iOS Clash配置教程' },
];

function urlToHtmlPath(url) {
  const clean = url.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? path.join(DIST_DIR, clean, 'index.html') : path.join(DIST_DIR, 'index.html');
}

function extractBalancedElement(html, openTagRegex) {
  const m = openTagRegex.exec(html);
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

function stripNonProseBlocks(fragment) {
  let s = fragment;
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
    /<section\b[^>]*class="[^"]*ga-observatory[^"]*"[\s\S]*?<\/section>/gi,
  ];
  for (const re of blockPatterns) {
    s = s.replace(re, ' ');
  }
  return s;
}

function decodeEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function countHan(text) {
  const matches = text.match(/\p{Script=Han}/gu);
  return matches ? matches.length : 0;
}

export function auditSecondaryUrl(target) {
  const htmlPath = urlToHtmlPath(target.url);
  if (!fs.existsSync(htmlPath)) {
    return {
      ...target,
      exists: false,
      hasTopicMarker: false,
      contentSelector: 'none',
      rawHan: 0,
      effectiveHan: 0,
      duplicateCount: 0,
      remainingHan: MIN_HAN_CHARS,
      passed: false,
      buildArtifact: path.relative(process.cwd(), htmlPath).replace(/\\/g, '/'),
      sections: [],
    };
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  let body = extractBalancedElement(html, /<div\b[^>]*\bdata-topic-content\b[^>]*>/i);
  const hasTopicMarker = Boolean(body);
  const contentSelector = hasTopicMarker ? 'div[data-topic-content]' : 'div.vp-doc (baseline fallback)';
  if (!body) {
    body = extractBalancedElement(html, /<div\b[^>]*class="[^"]*\bvp-doc\b[^"]*"[^>]*>/i) || '';
  }

  let work = body;
  while (true) {
    const card = extractBalancedElement(work, /<div\b[^>]*class="[^"]*\bga-card\b[^"]*"[^>]*>/i);
    if (!card) break;
    work = work.replace(card, ' ');
  }

  const h2Split = work.split(/(<h2\b[\s\S]*?<\/h2>)/i);
  const seenParagraphs = new Set();
  const sections = [];
  let currentHeading = '导语与核心结论';
  let rawHan = 0;
  let effectiveHan = 0;
  let duplicateCount = 0;

  for (const part of h2Split) {
    const h2m = part.match(/^<h2\b[^>]*>([\s\S]*?)<\/h2>$/i);
    if (h2m) {
      currentHeading = decodeEntities(h2m[1].replace(/<[^>]+>/g, '').replace(/\u200B/g, '').trim());
    } else {
      const cleaned = stripNonProseBlocks(part);
      const proseMatches = [...cleaned.matchAll(/<(p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
      let secRaw = 0;
      let secEff = 0;
      for (const pm of proseMatches) {
        const inner = decodeEntities(pm[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        if (!inner) continue;
        const h = countHan(inner);
        secRaw += h;
        if (seenParagraphs.has(inner)) {
          duplicateCount++;
        } else {
          seenParagraphs.add(inner);
          secEff += h;
        }
      }
      rawHan += secRaw;
      effectiveHan += secEff;
      if (secEff > 0 || currentHeading !== '导语与核心结论') {
        sections.push({ heading: currentHeading, rawHan: secRaw, effectiveHan: secEff });
      }
    }
  }

  const remainingHan = Math.max(0, MIN_HAN_CHARS - effectiveHan);
  const passed = hasTopicMarker && effectiveHan >= MIN_HAN_CHARS;

  return {
    ...target,
    exists: true,
    hasTopicMarker,
    contentSelector,
    rawHan,
    effectiveHan,
    duplicateCount,
    remainingHan,
    passed,
    buildArtifact: path.relative(process.cwd(), htmlPath).replace(/\\/g, '/'),
    sections,
  };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('audit-secondary-content.mjs')) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const args = process.argv.slice(2);
  const urlFlagIdx = args.indexOf('--url');
  const strictFlag = args.includes('--strict');
  const targetUrl = urlFlagIdx !== -1 ? args[urlFlagIdx + 1] : null;

  const list = targetUrl ? SECONDARY_TARGETS.filter((t) => t.url === targetUrl) : SECONDARY_TARGETS;
  if (list.length === 0) {
    console.error(`Unknown secondary URL: ${targetUrl}`);
    process.exit(1);
  }

  const results = list.map(auditSecondaryUrl);
  let anyFail = false;

  for (const r of results) {
    const label = r.passed ? 'PASS (>=10000)' : `FAIL (缺 ${r.remainingHan} 字${r.hasTopicMarker ? '' : ', 无 data-topic-content'})`;
    console.log(`[${r.priority}] ${r.url} (${r.title}) => raw=${r.rawHan} / effective=${r.effectiveHan} (dup=${r.duplicateCount}) | ${label}`);
    if (targetUrl) {
      for (const s of r.sections) {
        console.log(`    - ${s.heading}: ${s.effectiveHan} 字`);
      }
    }
    if (!r.passed) anyFail = true;
  }

  if (!targetUrl) {
    fs.writeFileSync(path.join(REPORTS_DIR, 'secondary-content-count.json'), JSON.stringify({
      auditedAt: new Date().toISOString(),
      minHanChars: MIN_HAN_CHARS,
      countMethod: 'HTML <div data-topic-content> -> strip script/style/table/pre/code/button/svg/nav/header/footer/h1-h6/.ga-observatory/.ga-card -> deduplicate <p>/<li>/<blockquote> -> Unicode Script=Han',
      totalTargets: results.length,
      passedCount: results.filter((x) => x.passed).length,
      results,
    }, null, 2), 'utf8');
  }

  if ((strictFlag || targetUrl) && anyFail) {
    process.exit(1);
  }
}
