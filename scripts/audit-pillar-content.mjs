import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const MIN_HAN_CHARS = 10000;

export const PILLAR_TARGETS = [
  { url: '/recommend/', priority: 'S', title: '机场推荐专题', exempt: false },
  { url: '/pricing/', priority: 'S', title: '价格套餐专题', exempt: false },
  { url: '/brands/', priority: 'S', title: '33家品牌库专题', exempt: false },
  { url: '/clients/', priority: 'S', title: '全平台客户端知识库', exempt: false },
  { url: '/reviews/', priority: 'A', title: '深度评测专题', exempt: false },
  { url: '/guides/', priority: 'A', title: '使用指南专题', exempt: false },
  { url: '/network/', priority: 'A', title: '网络线路与协议百科', exempt: false },
  { url: '/ai/', priority: 'A', title: 'AI与流媒体场景专题', exempt: false },
  { url: '/risk/', priority: 'B', title: '风险预警与历史档案', exempt: false },
  { url: '/troubleshooting/', priority: 'B', title: '故障排查专题', exempt: false },
];

export const EXEMPT_ROUTES = [
  { url: '/', reason: '品牌首页（遵循 Site DNA 视觉与多专题分发职责，不替换为万字长文）' },
  { url: '/tools/', reason: '纯消费决策交互工具中心（6大交互工具聚合页）' },
  { url: '/compare/', reason: '纯多品牌横向对比交互工具页' },
  { url: '/search/', reason: 'Pagefind 全站搜索功能页' },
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
      if (depth === 0) {
        return html.slice(startIdx, match.index + match[0].length);
      }
    } else if (!match[0].endsWith('/>')) {
      depth++;
    }
  }
  return html.slice(startIdx);
}

function stripNonProseBlocks(fragment) {
  let s = fragment;
  // Remove non-prose blocks (tables, scripts, styles, code, buttons, interactive/ad cards, headings)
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

export function auditHtmlFile(url) {
  const htmlPath = urlToHtmlPath(url);
  if (!fs.existsSync(htmlPath)) {
    return { url, exists: false, hasPillarMarker: false, hanCount: 0, passed: false, gap: MIN_HAN_CHARS, sections: [] };
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  let markerBody = extractBalancedElement(html, /<div\b[^>]*\bdata-pillar-body\b[^>]*>/i);
  const hasPillarMarker = Boolean(markerBody);
  if (!markerBody) {
    // Fallback to VitePress doc container for pre-upgrade baseline inspection
    markerBody = extractBalancedElement(html, /<div\b[^>]*class="[^"]*\bvp-doc\b[^"]*"[^>]*>/i) || '';
  }

  // Remove any .ga-card / .custom-block / affiliate blocks inside before counting
  let work = markerBody;
  // Strip any ga-card divs cleanly
  while (true) {
    const card = extractBalancedElement(work, /<div\b[^>]*class="[^"]*\bga-card\b[^"]*"[^>]*>/i);
    if (!card) break;
    work = work.replace(card, ' ');
  }

  // Split by H2 headings to inspect per-section Han distribution
  const h2Split = work.split(/(<h2\b[\s\S]*?<\/h2>)/i);
  const seenParagraphs = new Set();
  const sections = [];
  let currentHeading = '导语与核心结论';
  let totalHan = 0;

  const processChunk = (heading, chunkHtml) => {
    const cleaned = stripNonProseBlocks(chunkHtml);
    const proseMatches = [...cleaned.matchAll(/<(p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
    let secHan = 0;
    let duplicateSkipped = 0;
    for (const pm of proseMatches) {
      const inner = decodeEntities(pm[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      if (!inner) continue;
      if (seenParagraphs.has(inner)) {
        duplicateSkipped++;
        continue;
      }
      seenParagraphs.add(inner);
      secHan += countHan(inner);
    }
    totalHan += secHan;
    if (secHan > 0 || heading !== '导语与核心结论') {
      sections.push({ heading, hanCount: secHan, duplicateSkipped });
    }
  };

  for (const part of h2Split) {
    const h2m = part.match(/^<h2\b[^>]*>([\s\S]*?)<\/h2>$/i);
    if (h2m) {
      currentHeading = decodeEntities(h2m[1].replace(/<[^>]+>/g, '').replace(/\u200B/g, '').trim());
    } else {
      processChunk(currentHeading, part);
    }
  }

  const gap = Math.max(0, MIN_HAN_CHARS - totalHan);
  const passed = hasPillarMarker && totalHan >= MIN_HAN_CHARS;
  return {
    url,
    exists: true,
    hasPillarMarker,
    hanCount: totalHan,
    gap,
    passed,
    sections,
  };
}

// CLI execution
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('audit-pillar-content.mjs')) {
  const args = process.argv.slice(2);
  const urlFlagIdx = args.indexOf('--url');
  const strictFlag = args.includes('--strict');
  const targetUrl = urlFlagIdx !== -1 ? args[urlFlagIdx + 1] : null;

  const list = targetUrl ? PILLAR_TARGETS.filter((t) => t.url === targetUrl) : PILLAR_TARGETS;
  if (list.length === 0) {
    console.error(`Unknown URL target: ${targetUrl}`);
    process.exit(1);
  }

  let anyFail = false;
  for (const t of list) {
    const res = auditHtmlFile(t.url);
    const statusLabel = res.passed ? 'PASS (>=10000)' : `FAIL (缺 ${res.gap} 字${res.hasPillarMarker ? '' : ', 无 data-pillar-body'})`;
    console.log(`[${t.priority}] ${t.url} (${t.title}) => ${res.hanCount} 有效汉字 | ${statusLabel}`);
    if (targetUrl) {
      for (const s of res.sections) {
        console.log(`    - ${s.heading}: ${s.hanCount} 字`);
      }
    }
    if (!res.passed) anyFail = true;
  }

  if ((strictFlag || targetUrl) && anyFail) {
    process.exit(1);
  }
}
