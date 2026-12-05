import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'docs/.vitepress/dist');
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
export const MIN_HAN_CHARS = 10000;

export const THIRD_LEVEL_TARGETS = [
  {
    id: 'art-gsy-04',
    url: '/compare/gsy-vs-muguang/',
    parent: '/compare/',
    priority: 'S',
    title: '光速云 vs 暮光加速：20-25元专线机场、订阅政策与一次包对比',
    keyword: '光速云和暮光加速哪个好',
  },
  {
    id: 'art-gsy-01',
    url: '/reviews/gsy-99-vs-147/',
    parent: '/reviews/',
    priority: 'S',
    title: '光速云99元轻量版 vs 147元永久套餐：低频用户买哪个更省',
    keyword: '光速云99元轻量版值得买吗',
  },
  {
    id: 'art-gsy-02',
    url: '/reviews/gsy-jisu-vs-liuguang/',
    parent: '/reviews/',
    priority: 'P1',
    title: '光速云极速版25元月付与流光版34元套餐性价比与周期折扣实算',
    keyword: '光速云极速版和流光版区别',
  },
  {
    id: 'art-gsy-03',
    url: '/reviews/gsy-coupon-amm-guide/',
    parent: '/reviews/',
    priority: 'P1',
    title: '光速云新人优惠码 AMM 适用范围与不打折套餐明细核对',
    keyword: '光速云优惠码AMM怎么用',
  },
  {
    id: 'art-gsy-05',
    url: '/compare/gsy-vs-xingdaomeng/',
    parent: '/compare/',
    priority: 'P2',
    title: '光速云 vs 星岛梦：同为2020年老牌25元150G+档位怎么选',
    keyword: '光速云对比星岛梦',
  },
  {
    id: 'art-gsy-06',
    url: '/guides/gsy-ai-split-rules/',
    parent: '/guides/',
    priority: 'P1',
    title: '光速云如何配置 Clash Verge Rev 与 Shadowrocket 分流 ChatGPT/Claude',
    keyword: '光速云怎么用ChatGPT',
  },
  {
    id: 'art-gsy-07',
    url: '/guides/gsy-client-vs-sub/',
    parent: '/guides/',
    priority: 'P2',
    title: '光速云自研客户端与第三方订阅切换边界及多设备使用限制解读',
    keyword: '光速云自研客户端怎么样',
  },
  {
    id: 'art-gsy-08',
    url: '/reviews/gsy-custom-680/',
    parent: '/reviews/',
    priority: 'P2',
    title: '光速云680元定制版500GB独立原生IP跨境业务沟通前置清单',
    keyword: '光速云定制版适合什么业务',
  },
  {
    id: 'art-beg-01',
    url: '/guides/annual-vs-monthly-trap/',
    parent: '/guides/',
    priority: 'P1',
    title: '2026年第一次买机场怎么看“年付折算”和“全年总流量包”陷阱',
    keyword: '年付机场和月付机场区别',
  },
  {
    id: 'art-beg-02',
    url: '/guides/exclusive-vs-thirdparty/',
    parent: '/guides/',
    priority: 'P1',
    title: '专属客户端机场和开放 Clash 订阅机场，纯新手到底怎么选',
    keyword: '专属客户端机场好用吗',
  },
  {
    id: 'art-beg-03',
    url: '/guides/isp-route-matching/',
    parent: '/guides/',
    priority: 'P2',
    title: '校园网、移动宽带与电信联通选机场线路有哪些真实差异',
    keyword: '移动宽带用什么机场线路',
  },
  {
    id: 'art-beg-04',
    url: '/guides/first-week-testing/',
    parent: '/guides/',
    priority: 'P1',
    title: '买完机场第一周晚高峰怎么测：RTT、丢包、4K起播与AI验证五步法',
    keyword: '机场买回来怎么测试好坏',
  },
  {
    id: 'art-beg-05',
    url: '/guides/backup-onetime-airport/',
    parent: '/guides/',
    priority: 'P1',
    title: '备用一次性不过期机场怎么搭：主备切换与防失联气囊预算指南',
    keyword: '备用机场买什么合适',
  },
  {
    id: 'art-beg-06',
    url: '/risk/airport-exit-signals/',
    parent: '/risk/',
    priority: 'P2',
    title: '机场买完连不上或怀疑要跑路时，如何保存凭证与快速迁移备用节点',
    keyword: '机场跑路前兆有哪些',
  },
];

function urlToHtmlPath(url) {
  const clean = url.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? path.join(DIST_DIR, clean, 'index.html') : path.join(DIST_DIR, 'index.html');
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
  // Strip hidden containers and observatory/card blocks with balanced tags
  s = stripBalancedByPattern(s, /<(?:div|section|aside|article)\b[^>]*class="[^"]*\bga-(?:card|observatory)\b[^"]*"[^>]*>/i);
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

export function auditHtmlContent(html, targetMeta = {}) {
  const body = extractBalancedElement(html, /<div\b[^>]*\bdata-content-body\b[^>]*>/i);
  const hasContentBody = Boolean(body);
  const contentSelector = hasContentBody ? 'div[data-content-body]' : 'none';

  if (!body) {
    return {
      ...targetMeta,
      hasContentBody: false,
      contentSelector,
      rawHan: 0,
      effectiveHan: 0,
      duplicateCount: 0,
      remainingHan: MIN_HAN_CHARS,
      passed: false,
      sections: [],
    };
  }

  let work = stripBalancedByPattern(body, /<(?:div|section|aside|article)\b[^>]*class="[^"]*\bga-(?:card|observatory)\b[^"]*"[^>]*>/i);
  work = stripBalancedByPattern(work, /<(?:div|section|aside|article|ul|ol)\b[^>]*\bhidden(?:\s*=\s*["'][^"']*["'])?(?=[\s>])[^>]*>/i);
  work = stripBalancedByPattern(work, /<(?:div|section|aside|article|ul|ol)\b[^>]*\baria-hidden\s*=\s*["']true["'][^>]*>/i);
  work = stripBalancedByPattern(work, /<(?:div|section|aside|article|ul|ol)\b[^>]*\bstyle\s*=\s*["'][^"']*display\s*:\s*none[^"']*["'][^>]*>/i);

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
  const passed = hasContentBody && effectiveHan >= MIN_HAN_CHARS;

  return {
    ...targetMeta,
    hasContentBody,
    contentSelector,
    rawHan,
    effectiveHan,
    duplicateCount,
    remainingHan,
    passed,
    sections,
  };
}

export function auditThirdLevelUrl(target) {
  const htmlPath = urlToHtmlPath(target.url);
  if (!fs.existsSync(htmlPath)) {
    return {
      ...target,
      exists: false,
      hasContentBody: false,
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
  const res = auditHtmlContent(html, target);
  return {
    ...res,
    exists: true,
    buildArtifact: path.relative(process.cwd(), htmlPath).replace(/\\/g, '/'),
  };
}

function runSelfTests() {
  const longProse = '中文实测校验汉字'.repeat(1260); // 8 * 1260 = 10080 Han chars
  const cases = [
    {
      name: '1. Real prose >= 10000 passes',
      html: `<div data-content-body><h2>第一节</h2><p>${longProse}</p></div>`,
      assert: (r) => r.passed === true && r.hasContentBody === true && r.effectiveHan === 10080,
    },
    {
      name: '2. Duplicate paragraph deduplication',
      html: `<div data-content-body><p>这是完全重复的一段验证文字内容</p><p>这是完全重复的一段验证文字内容</p></div>`,
      assert: (r) => r.rawHan === 30 && r.effectiveHan === 15 && r.duplicateCount === 1 && r.passed === false,
    },
    {
      name: '3. Exclude nav, pre, code, button, h2',
      html: `<div data-content-body><nav><p>导航汉字忽略</p></nav><pre><code>代码汉字忽略</code></pre><button>按钮忽略</button><h2>标题汉字忽略</h2><p>正文有效汉字</p></div>`,
      assert: (r) => r.effectiveHan === 6 && r.rawHan === 6,
    },
    {
      name: '4. Exclude table and .ga-card/.ga-observatory',
      html: `<div data-content-body><table><tr><td><p>表格汉字忽略</p></td></tr></table><div class="ga-card"><p>卡片汉字忽略</p></div><section class="ga-observatory"><p>图表汉字忽略</p></section><p>仅统计此处正文</p></div>`,
      assert: (r) => r.effectiveHan === 7,
    },
    {
      name: '5. Exclude hidden / aria-hidden="true" / display:none',
      html: `<div data-content-body><div style="display: none"><p>隐藏区块一</p></div><p hidden>隐藏区块二</p><div aria-hidden="true"><p>隐藏区块三</p></div><p>唯一可见汉字</p></div>`,
      assert: (r) => r.effectiveHan === 6,
    },
    {
      name: '6. Missing data-content-body fails',
      html: `<div class="vp-doc"><p>${longProse}</p></div>`,
      assert: (r) => r.hasContentBody === false && r.passed === false && r.effectiveHan === 0,
    },
    {
      name: '7. Below 10000 effective Han fails',
      html: `<div data-content-body><p>不足一万字的正文内容测试</p></div>`,
      assert: (r) => r.hasContentBody === true && r.passed === false && r.effectiveHan === 12 && r.remainingHan === 9988,
    },
  ];

  let failures = 0;
  for (const tc of cases) {
    const res = auditHtmlContent(tc.html, { url: '/self-test/' });
    const ok = tc.assert(res);
    console.log(`[SELF-TEST] ${ok ? 'PASS' : 'FAIL'} - ${tc.name} (effective=${res.effectiveHan}, raw=${res.rawHan}, dup=${res.duplicateCount}, hasContainer=${res.hasContentBody})`);
    if (!ok) failures++;
  }
  if (failures > 0) {
    console.error(`Self-test failed: ${failures}/${cases.length}`);
    process.exit(1);
  }
  console.log(`All ${cases.length} self-tests passed.`);
}

function escapeCsv(val) {
  const s = String(val ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('audit-third-level-content.mjs')) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    runSelfTests();
    process.exit(0);
  }

  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const urlFlagIdx = args.indexOf('--url');
  const strictFlag = args.includes('--strict');
  const targetUrl = urlFlagIdx !== -1 ? args[urlFlagIdx + 1] : null;

  const list = targetUrl ? THIRD_LEVEL_TARGETS.filter((t) => t.url === targetUrl) : THIRD_LEVEL_TARGETS;
  if (list.length === 0) {
    console.error(`Unknown third-level URL: ${targetUrl}`);
    process.exit(1);
  }

  const results = list.map(auditThirdLevelUrl);
  let anyFail = false;

  for (const r of results) {
    const label = r.passed ? 'PASS (>=10000)' : `FAIL (缺 ${r.remainingHan} 字${r.hasContentBody ? '' : ', 无 data-content-body'})`;
    console.log(`[${r.priority}] ${r.url} (${r.title}) => raw=${r.rawHan} / effective=${r.effectiveHan} (dup=${r.duplicateCount}) | ${label}`);
    if (targetUrl) {
      for (const s of r.sections) {
        console.log(`    - ${s.heading}: ${s.effectiveHan} 字`);
      }
    }
    if (!r.passed) anyFail = true;
  }

  if (!targetUrl) {
    fs.writeFileSync(
      path.join(REPORTS_DIR, 'third-level-content-audit.json'),
      JSON.stringify(
        {
          auditedAt: new Date().toISOString(),
          minHanChars: MIN_HAN_CHARS,
          countMethod:
            'HTML <div data-content-body> -> strip script/style/noscript/table/pre/code/button/svg/nav/header/footer/h1-h6/.ga-observatory/.ga-card/hidden/aria-hidden/display:none -> deduplicate <p>/<li>/<blockquote> -> Unicode Script=Han',
          totalTargets: results.length,
          passedCount: results.filter((x) => x.passed).length,
          results,
        },
        null,
        2,
      ),
      'utf8',
    );

    const header = 'id,priority,url,parent,keyword,hasContentBody,rawHan,effectiveHan,duplicateCount,remainingHan,passed';
    const rows = results.map((r) =>
      [
        r.id,
        r.priority,
        r.url,
        r.parent,
        r.keyword,
        r.hasContentBody,
        r.rawHan,
        r.effectiveHan,
        r.duplicateCount,
        r.remainingHan,
        r.passed,
      ]
        .map(escapeCsv)
        .join(','),
    );
    fs.writeFileSync(path.join(REPORTS_DIR, 'third-level-content-length.csv'), [header, ...rows].join('\n') + '\n', 'utf8');
  }

  if ((strictFlag || targetUrl) && anyFail) {
    process.exit(1);
  }
}
