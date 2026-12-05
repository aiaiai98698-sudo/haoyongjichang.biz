import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE = path.resolve(process.cwd());
const SOURCE_DIR = process.env.GA_SOURCE_DIR || '';
const BRAND_LIST_PATH = SOURCE_DIR ? path.join(SOURCE_DIR, '推广机场品牌清单.txt') : '';
const GSY_INFO_PATH = SOURCE_DIR ? path.join(SOURCE_DIR, '主推光速云品牌信息.txt') : '';
const CLIENTS_INFO_PATH = SOURCE_DIR ? path.join(SOURCE_DIR, '第三方代理客户端.txt') : '';
const SPEEDTEST_MANIFEST_PATH = path.join(WORKSPACE, 'docs/public/evidence/speedtest/speedtest-manifest.json');
const GSY_IMAGES_DIR = path.join(WORKSPACE, 'docs/public/evidence/guangsuyun');
const OUT_DIR = path.join(WORKSPACE, 'docs/data');

fs.mkdirSync(OUT_DIR, { recursive: true });

if (!SOURCE_DIR || !fs.existsSync(BRAND_LIST_PATH) || !fs.existsSync(GSY_INFO_PATH) || !fs.existsSync(CLIENTS_INFO_PATH)) {
  if (fs.existsSync(path.join(OUT_DIR, 'brands.json')) && fs.existsSync(path.join(OUT_DIR, 'packages.json'))) {
    console.log('GA_SOURCE_DIR not set or source files absent; reusing committed docs/data/*.json.');
    process.exit(0);
  }
  console.error('Error: GA_SOURCE_DIR raw source files missing and no committed docs/data/brands.json found.');
  process.exit(1);
}

const BRAND_META = {
  '光速云': { id: 'brand-01', slug: 'guangsuyun', accent: '#D66B48', commercialOrder: 1 },
  '暮光加速': { id: 'brand-02', slug: 'muguangjiasu', accent: '#6366F1', commercialOrder: 2 },
  '飞猫云': { id: 'brand-03', slug: 'feimaoyun', accent: '#0EA5E9', commercialOrder: 3 },
  '微风网络': { id: 'brand-04', slug: 'weifengwangluo', accent: '#10B981', commercialOrder: 4 },
  '大佬云': { id: 'brand-05', slug: 'dalaoyun', accent: '#F59E0B', commercialOrder: 5 },
  '星岛梦': { id: 'brand-06', slug: 'xingdaomeng', accent: '#8B5CF6', commercialOrder: 6 },
  '速界': { id: 'brand-07', slug: 'sujie', accent: '#06B6D4', commercialOrder: 7 },
  '隐形人': { id: 'brand-08', slug: 'yinxingren', accent: '#64748B', commercialOrder: 8 },
  'U1S1': { id: 'brand-09', slug: 'u1s1', accent: '#EC4899', commercialOrder: 9 },
  '唯兔云': { id: 'brand-10', slug: 'weituyun', accent: '#F43F5E', commercialOrder: 10 },
  '光年梯': { id: 'brand-19', slug: 'guangnianti', accent: '#3B82F6', commercialOrder: 11 },
  '快狸': { id: 'brand-13', slug: 'kuaili', accent: '#F97316', commercialOrder: 12 },
  '二猫云': { id: 'brand-12', slug: 'ermaoyun', accent: '#14B8A6', commercialOrder: 13 },
  '小明 Cloud': { id: 'brand-11', slug: 'xiaoming-cloud', accent: '#84CC16', commercialOrder: 14 },
  '无忧链接': { id: 'brand-14', slug: 'wuyoulianjie', accent: '#22C55E', commercialOrder: null },
  'Firefly': { id: 'brand-15', slug: 'firefly', accent: '#EAB308', commercialOrder: null },
  '宇宙云': { id: 'brand-16', slug: 'yuzhouyun', accent: '#6366F1', commercialOrder: null },
  '灵猫网络': { id: 'brand-17', slug: 'lingmaowangluo', accent: '#A855F7', commercialOrder: null },
  '极连云': { id: 'brand-18', slug: 'jilianyun', accent: '#0284C7', commercialOrder: null },
  '一翻云': { id: 'brand-20', slug: 'yifanyun', accent: '#2563EB', commercialOrder: null },
  'SOGO云': { id: 'brand-21', slug: 'sogoyun', accent: '#0D9488', commercialOrder: null },
  '可信云': { id: 'brand-22', slug: 'kexinyun', accent: '#059669', commercialOrder: null },
  '闪跃': { id: 'brand-23', slug: 'shanyue', accent: '#D97706', commercialOrder: null },
  '全球云': { id: 'brand-24', slug: 'quanqiuyun', accent: '#4F46E5', commercialOrder: null },
  '闪电鼠': { id: 'brand-25', slug: 'shandianshu', accent: '#CA8A04', commercialOrder: null },
  '云界线': { id: 'brand-26', slug: 'yunjiexian', accent: '#0891B2', commercialOrder: null },
  '榴莲云': { id: 'brand-27', slug: 'liulianyun', accent: '#65A30D', commercialOrder: null },
  '神行加速': { id: 'brand-28', slug: 'shenxingjiasu', accent: '#DC2626', commercialOrder: null },
  '环球梯': { id: 'brand-29', slug: 'huanqiuti', accent: '#2563EB', commercialOrder: null },
  '梯子云': { id: 'brand-30', slug: 'tiziyun', accent: '#7C3AED', commercialOrder: null },
  '灵动云': { id: 'brand-31', slug: 'lingdongyun', accent: '#475569', commercialOrder: null },
  '浪网': { id: 'brand-32', slug: 'langwang', accent: '#475569', commercialOrder: null },
  '边缘节点': { id: 'brand-33', slug: 'edgenova', accent: '#475569', commercialOrder: null, displayName: '边缘节点 EdgeNova' },
};

const SPEEDTEST_IMAGE_FILES = {
  'SOGO云': ['sogoyun-speedtest.png'],
  'U1S1': ['u1s1-speedtest.png'],
  '一翻云': ['yifanyun-speedtest.png'],
  '二猫云': ['ermaoyun-speedtest.png'],
  '光年梯': ['guangnianti-speedtest.png'],
  '光速云': ['guangsuyun-speedtest.png'],
  '全球云': ['quanqiuyun-speedtest.png'],
  '可信云': ['kexinyun-speedtest.png'],
  '唯兔云': ['weituyun-speedtest.png'],
  '宇宙云': ['yuzhouyun-speedtest.png'],
  '快狸': ['kuaili-speedtest.png'],
  '灵猫网络': ['lingmaowangluo-speedtest.png'],
  '速界': ['sujie-speedtest.png'],
  '飞猫云': ['feimaoyun-speedtest.png'],
  '微风网络': ['weifengwangluo-speedtest.png'],
  '无忧链接': ['wuyoulianjie-1.jpg', 'wuyoulianjie-2.jpg'],
};

const rawBrandText = fs.readFileSync(BRAND_LIST_PATH, 'utf8');
const rawGsyText = fs.readFileSync(GSY_INFO_PATH, 'utf8');
const rawClientsText = fs.readFileSync(CLIENTS_INFO_PATH, 'utf8');
const speedManifest = JSON.parse(fs.readFileSync(SPEEDTEST_MANIFEST_PATH, 'utf8'));

const lines = rawBrandText.split(/\r?\n/);

// Parse brand blocks
const sectionStarts = [];
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^## (\d+)\.\s*(.+)$/);
  if (m) {
    const archiveOrder = parseInt(m[1], 10);
    const rawName = m[2].split('｜')[0].trim();
    sectionStarts.push({ lineIdx: i, archiveOrder, rawName });
  }
}

function parsePriceNum(str) {
  if (!str) return null;
  const m = str.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

function parseTrafficGb(str) {
  if (!str) return null;
  const s = str.trim();
  const tb = s.match(/(\d+(?:\.\d+)?)\s*T(?:B)?/i);
  if (tb) return Math.round(Number(tb[1]) * 1000);
  const gb = s.match(/(\d+(?:\.\d+)?)\s*G(?:B)?/i);
  if (gb) return Number(gb[1]);
  return null;
}

function cycleMonths(billingCycle) {
  if (!billingCycle) return null;
  if (billingCycle === '月付') return 1;
  if (billingCycle === '季付') return 3;
  if (billingCycle === '半年付') return 6;
  if (billingCycle === '年付' || billingCycle === '1年') return 12;
  if (billingCycle === '两年付') return 24;
  if (billingCycle === '三年付') return 36;
  return null;
}

function extractProtocols(blockText) {
  const found = [];
  if (/VLESS-Reality/i.test(blockText)) found.push('VLESS-Reality');
  else if (/VLESS/i.test(blockText)) found.push('VLESS');
  if (/Shadowsocks/i.test(blockText)) found.push('Shadowsocks');
  if (/Trojan/i.test(blockText)) found.push('Trojan');
  if (/Hysteria\s*2/i.test(blockText)) found.push('Hysteria 2');
  if (/VMess/i.test(blockText)) found.push('VMess');
  return found;
}

function extractRouteType(blockText) {
  const hasIEPL = /IEPL/i.test(blockText);
  const hasIPLC = /IPLC/i.test(blockText);
  const hasBGP = /BGP/i.test(blockText);
  const hasIntranet = /内网穿透|企业级内网专线/.test(blockText);
  if (hasIEPL && hasIPLC) return 'IEPL / IPLC 专线资料';
  if (hasIEPL && hasIntranet) return 'IEPL + 企业级内网专线资料';
  if (hasIEPL) return 'IEPL 专线资料';
  if (hasIPLC) return 'IPLC 专线资料';
  if (hasIntranet) return '内网穿透专线资料';
  if (hasBGP) return 'BGP 智能调度/中转资料';
  return '待核实';
}

function extractClientMode(blockText, brandName) {
  if (brandName === '快狸') {
    return {
      mode: 'hybrid-limited',
      label: '自研客户端 + 仅限一次性订阅（Clash/Shadowrocket）',
      supportsThirdPartySub: true,
      note: '资料明确标注 Clash、Shadowrocket 仅限一次性订阅。',
    };
  }
  if (/仅.*专属客户端|不提供订阅链接/.test(blockText)) {
    return {
      mode: 'exclusive-only',
      label: '仅专属客户端（不提供第三方订阅链接）',
      supportsThirdPartySub: false,
      note: '正文注明下载登录即用，不提供 Clash/Shadowrocket 订阅链接。',
    };
  }
  if (/专属客户端下载登录即用/.test(blockText) && !/第三方订阅|支持第三方客户端|通用订阅/.test(blockText)) {
    return {
      mode: 'exclusive-unconfirmed-thirdparty',
      label: '专属客户端登录即用（第三方订阅政策未明确）',
      supportsThirdPartySub: null,
      note: '资料未明确当前第三方订阅政策，不自动归入 Clash 已确认兼容。',
    };
  }
  if (/自研.*客户端.*第三方订阅|第三方订阅导入|支持第三方客户端|支持通用订阅/.test(blockText)) {
    return {
      mode: 'dual',
      label: '自研客户端 + 支持第三方订阅（Clash/Shadowrocket 等）',
      supportsThirdPartySub: true,
      note: '同时记录自研客户端与第三方订阅导入支持（具体支持客户端以实测为准）。',
    };
  }
  if (/支持第三方订阅导入|支持第三方客户端/.test(blockText)) {
    return {
      mode: 'third-party',
      label: '支持第三方订阅导入（Clash/Shadowrocket 等）',
      supportsThirdPartySub: true,
      note: '资料记载支持第三方客户端订阅导入。',
    };
  }
  return {
    mode: 'unknown',
    label: '待核实',
    supportsThirdPartySub: null,
    note: '当前档案未提供完整客户端与订阅政策说明。',
  };
}

function extractCoupon(blockText, brandName) {
  if (brandName === '光速云') return { code: 'AMM', note: '新人优惠码（具体折扣与适用套餐以实际活动为准）' };
  const m1 = blockText.match(/优惠码(?:候选)?[：:]\s*([^\n]+)/);
  if (m1) {
    const val = m1[1].replace(/[`*]/g, '').trim();
    if (/未提供/.test(val)) return { code: null, note: '未提供' };
    return { code: val, note: '来源档案记录' };
  }
  const m2 = blockText.match(/优惠码\s+`?([A-Za-z0-9_]+)`?/);
  if (m2) return { code: m2[1], note: '来源档案记录' };
  if (brandName === '快狸') return { code: 'kl888 / kuaili101', note: 'kl888（8折）；kuaili101（三年付6折）' };
  return { code: null, note: '待核实' };
}

function extractUrls(blockText, isHistorical) {
  const matches = [...blockText.matchAll(/https?:\/\/[^\s`'"）)]+/g)].map((m) => m[0]);
  // Deduplicate and fix double https in raw archive note of kuaili
  const clean = [];
  for (const u of matches) {
    if (u.includes('https://https://')) continue;
    if (!clean.includes(u)) clean.push(u);
  }
  return {
    primaryUrl: clean[0] || null,
    candidateUrls: clean,
    isHistoricalLink: isHistorical,
  };
}

function parseMarkdownTables(blockLines) {
  const tables = [];
  let i = 0;
  while (i < blockLines.length) {
    if (blockLines[i].trim().startsWith('|') && i + 1 < blockLines.length && /^\|[\s:|-]+\|$/.test(blockLines[i + 1].trim())) {
      const headers = blockLines[i].split('|').slice(1, -1).map((s) => s.trim());
      const rows = [];
      let j = i + 2;
      while (j < blockLines.length && blockLines[j].trim().startsWith('|')) {
        const cols = blockLines[j].split('|').slice(1, -1).map((s) => s.trim());
        rows.push(cols);
        j++;
      }
      tables.push({ startLine: i, headers, rows });
      i = j;
    } else {
      i++;
    }
  }
  return tables;
}

const SERVICES = ['ChatGPT', 'Claude', 'Gemini', 'Netflix', 'Disney+', 'YouTube', 'HBO Max', 'TikTok', 'Spotify'];

function parseStreamingMatrix(blockText, brandName, isHistorical) {
  const statusMap = {};
  for (const s of SERVICES) {
    statusMap[s] = { service: s, status: isHistorical ? 'Historical' : 'Not Tested', note: '未提供逐项测试数据' };
  }

  // Look for ### AI 与流媒体资料 section
  const aiSecMatch = blockText.match(/### AI 与流媒体资料[\s\S]*?(?=\n### |\n---|$)/);
  if (!aiSecMatch) return Object.values(statusMap);
  const aiSec = aiSecMatch[0];

  if (/未提供统一逐项测试数据|缺乏统一实测数据|具体平台可用性为 unknown|未提供完整说明/.test(aiSec)) {
    return Object.values(statusMap);
  }

  const linesArr = aiSec.split(/\r?\n/);
  for (const line of linesArr) {
    if (/资料记载支持[：:]/.test(line)) {
      for (const s of SERVICES) {
        if (line.includes(s)) {
          statusMap[s] = {
            service: s,
            status: isHistorical ? 'Historical' : 'Vendor Data',
            note: '档案文字记载支持（非本站独立机器实测）',
          };
        }
      }
    }
    if (/资料记载视节点而定[：:]/.test(line)) {
      for (const s of SERVICES) {
        if (line.includes(s)) {
          statusMap[s] = {
            service: s,
            status: isHistorical ? 'Historical' : 'Partial',
            note: '资料记载视节点与地区而定',
          };
        }
      }
    }
  }
  return Object.values(statusMap);
}

const brands = [];
const packages = [];
const priceHistory = [];
const promotionLinks = [];
const performanceTests = [];
const streamingTests = [];
const riskRecords = [];
const evidenceRecords = [];

for (let idx = 0; idx < sectionStarts.length; idx++) {
  const cur = sectionStarts[idx];
  const endLine = idx + 1 < sectionStarts.length ? sectionStarts[idx + 1].lineIdx : lines.length;
  const blockLines = lines.slice(cur.lineIdx, endLine);
  const blockText = blockLines.join('\n');
  const meta = BRAND_META[cur.rawName];
  if (!meta) {
    throw new Error(`Missing BRAND_META for: ${cur.rawName}`);
  }

  const isHistorical = /档案状态：historical|历史注册链接|历史品牌档案/.test(blockText);
  const origArchiveMatch = blockText.match(/原始档案序号[：:]\s*(\d+)/);
  const operatingMatch = blockText.match(/(\d{4})\s*年(?:起)?(?:开始)?(?:运营|开业)/);
  const urls = extractUrls(blockText, isHistorical);
  const coupon = extractCoupon(blockText, cur.rawName);
  const protocols = extractProtocols(blockText);
  const routeType = extractRouteType(blockText);
  const clientMode = extractClientMode(blockText, cur.rawName);

  const tables = parseMarkdownTables(blockLines);
  const pkgTables = tables.filter((t) => t.headers.includes('套餐名称') && t.headers.includes('计费方式'));
  const speedTables = tables.filter((t) => t.headers.includes('地区') && t.headers.includes('延迟'));

  let brandPackages = [];
  for (let tIdx = 0; tIdx < pkgTables.length; tIdx++) {
    const tbl = pkgTables[tIdx];
    // Check if historical supplemental table (e.g., Firefly 2026-08-09)
    const headerContext = blockLines.slice(Math.max(0, tbl.startLine - 4), tbl.startLine).join('\n');
    const isTableHistorical = isHistorical || /历史补充套餐|历史记录/.test(headerContext);
    for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
      const [pkgName, billingCycle, priceStr, trafficStr, trafficCycle] = tbl.rows[rIdx];
      const actualPriceCny = parsePriceNum(priceStr);
      const trafficGb = parseTrafficGb(trafficStr);
      const months = cycleMonths(billingCycle);
      const isOneTime = /一次性/.test(billingCycle) || /一次性/.test(trafficCycle || '');
      const isYearTotalTraffic = cur.rawName === '小明 Cloud' && billingCycle === '1年';

      let monthlyEquivalentCny = null;
      let isMonthlyEquivalent = false;
      if (!isOneTime && !isYearTotalTraffic && actualPriceCny !== null && months && months > 1) {
        monthlyEquivalentCny = Number((actualPriceCny / months).toFixed(2));
        isMonthlyEquivalent = true;
      }

      let resetRule = '待核实';
      if (isOneTime) resetRule = '一次性总量，不按月重置';
      else if (isYearTotalTraffic) resetRule = '1年总流量，非每月重置';
      else if (trafficCycle === '每月') resetRule = '按月重置（以品牌实际计费周期为准）';
      else if (trafficCycle) resetRule = trafficCycle;

      // Enrich Guangsuyun from 主推光速云品牌信息.txt where available
      let deviceLimit = '未统一注明';
      let multiplier = '未注明';
      let pkgRoute = routeType;
      let discountNote = null;
      if (cur.rawName === '光速云') {
        if (pkgName.includes('147')) {
          deviceLimit = '不限设备';
          pkgRoute = '原生稳定节点、单节点最高2.5Gbps';
          discountNote = '不打折';
        } else if (pkgName.includes('轻量版')) {
          deviceLimit = '不限设备';
          pkgRoute = '原生稳定节点';
          discountNote = '不打折';
        } else if (pkgName.includes('极速版')) {
          deviceLimit = '不限设备';
          multiplier = '全节点×1';
          pkgRoute = '全球IPLC / 单节点最高2.5Gbps';
          discountNote = '半年9折 / 年付8折 / 两年75折 / 三年7折';
        } else if (pkgName.includes('定制')) {
          deviceLimit = '不限客户端数量，多端同时在线无门槛';
          multiplier = '独享原生 IP / 独立带宽按需部署';
          pkgRoute = '全 IPLC 专线接入、7×24 运维';
          discountNote = '半年9折 / 年付8折 / 两年75折 / 三年7折';
        } else {
          multiplier = '资料记载部分套餐1倍流量';
        }
      }

      const pkgObj = {
        id: `${meta.slug}-pkg-${tIdx}-${rIdx + 1}`,
        brandId: meta.id,
        brandSlug: meta.slug,
        brandName: meta.displayName || cur.rawName,
        name: pkgName,
        actualPriceCny,
        billingCycle,
        monthlyEquivalentCny,
        isMonthlyEquivalent,
        isOneTime,
        trafficGb,
        trafficText: trafficStr || '未注明',
        trafficCycle: trafficCycle || '待核实',
        resetRule,
        multiplier,
        deviceLimit,
        routeType: pkgRoute,
        discountNote,
        source: isTableHistorical ? '推广机场品牌清单.txt（2026-08-09历史记录）' : (cur.rawName === '光速云' ? '推广机场品牌清单.txt + 主推光速云品牌信息.txt' : '推广机场品牌清单.txt'),
        recordedAt: isTableHistorical ? '2026-08-09' : '2026-12-02',
        status: isTableHistorical ? 'Historical' : 'Vendor Data',
      };
      packages.push(pkgObj);
      if (!isTableHistorical || isHistorical) {
        brandPackages.push(pkgObj);
      }
    }
  }

  // Extract entry pricing summary safely
  const activeMonthlyPkgs = brandPackages.filter((p) => p.billingCycle === '月付' && p.actualPriceCny !== null);
  const activeAnnualPkgs = brandPackages.filter((p) => (p.billingCycle === '年付' || p.billingCycle === '1年') && p.actualPriceCny !== null);
  const minMonthly = activeMonthlyPkgs.length ? Math.min(...activeMonthlyPkgs.map((p) => p.actualPriceCny)) : null;
  const minAnnual = activeAnnualPkgs.length ? Math.min(...activeAnnualPkgs.map((p) => p.actualPriceCny)) : null;

  // Fallback entry note for brands without full package tables
  let entryPriceSummary = '待核实';
  const basicDataLine = blockLines.find((l) => /\*\*基础数据[：:]\*\*/.test(l) || /- 年付折算入门/.test(l) || /- 起步价/.test(l));
  if (minMonthly !== null && minAnnual !== null) {
    entryPriceSummary = `月付 ¥${minMonthly} 起｜年付 ¥${minAnnual}/年起`;
  } else if (minMonthly !== null) {
    entryPriceSummary = `月付 ¥${minMonthly} 起`;
  } else if (minAnnual !== null) {
    entryPriceSummary = `年付 ¥${minAnnual}/年起`;
  } else if (basicDataLine) {
    entryPriceSummary = basicDataLine.replace(/\*\*基础数据[：:]\*\*\s*/, '').split('|').slice(0, 2).join('｜').trim();
  }

  // Intro paragraph
  const introIdx = blockLines.findIndex((l) => /^### 介绍说明/.test(l));
  let intro = '';
  if (introIdx !== -1) {
    const subLines = [];
    for (let k = introIdx + 1; k < blockLines.length; k++) {
      if (/^### |^---/.test(blockLines[k])) break;
      if (blockLines[k].trim()) subLines.push(blockLines[k].trim());
    }
    intro = subLines.join(' ');
  }

  // Features bullets
  const features = [];
  for (const l of blockLines) {
    if (/^- /.test(l) && !/资料记载支持|资料记载视节点而定|协议：|使用方式：|来源资料/.test(l)) {
      features.push(l.replace(/^- /, '').replace(/\*\*/g, '').trim());
    }
  }

  // Speedtest: 2026-10-19 text table + 2026-08-11 measured PNG
  const textSpeedRows = [];
  if (speedTables.length > 0) {
    for (const [region, latency, download] of speedTables[0].rows) {
      if (region.includes('暂无测速')) continue;
      textSpeedRows.push({
        region,
        latencyMs: parsePriceNum(latency),
        latencyRaw: latency,
        downloadMbps: parsePriceNum(download),
        downloadRaw: download,
      });
    }
  }

  const manifestEntry = speedManifest.assets.find((a) => a.brand === cur.rawName || (cur.rawName === '微风网络' && a.brand === '微风'));
  const speedImages = (SPEEDTEST_IMAGE_FILES[cur.rawName] || []).map((f) => `/evidence/speedtest/${f}`);

  const perfRecord = {
    brandId: meta.id,
    brandSlug: meta.slug,
    brandName: meta.displayName || cur.rawName,
    hasMeasuredScreenshot: Boolean(manifestEntry || speedImages.length > 0),
    measuredBatch: (manifestEntry || speedImages.length > 0)
      ? {
          batchId: speedManifest.batchId,
          measurementDate: speedManifest.measurementDate,
          testedAt: manifestEntry ? manifestEntry.testedAt : '2026-08-11（资料包补充图片，未列入 manifest 16条明细）',
          protocolDisplayed: manifestEntry ? manifestEntry.protocolDisplayed : '详见截图原文',
          toolFamily: manifestEntry ? manifestEntry.toolFamily : '详见截图原文',
          dateConfidence: manifestEntry ? manifestEntry.dateConfidence : 'supplemental-zip-asset',
          reviewNote: manifestEntry?.reviewNote || (manifestEntry ? null : '压缩包附带原图，未包含在 speedtest-manifest.json 明细中，发布前需单独核查时间戳。'),
          dataStatus: 'Measured',
          reviewStatus: 'review-required',
          images: speedImages,
          limitations: speedManifest.commonLimitations,
        }
      : null,
    userProvidedTextRecord: textSpeedRows.some((r) => r.latencyMs !== null || r.downloadMbps !== null)
      ? {
          recordedDate: '2026-10-19',
          timeWindow: '非晚高峰（原文标注）',
          dataStatus: 'User Provided',
          note: '用户提供的文字记录，未获原始机器测速文件，不作独立实测排名。',
          rows: textSpeedRows,
        }
      : null,
  };
  performanceTests.push(perfRecord);

  // Streaming & AI matrix
  const matrix = parseStreamingMatrix(blockText, cur.rawName, isHistorical);
  streamingTests.push({
    brandId: meta.id,
    brandSlug: meta.slug,
    brandName: meta.displayName || cur.rawName,
    services: matrix,
    source: '推广机场品牌清单.txt',
    recordedAt: isHistorical ? '2026-08-09' : '2026-12-02',
  });

  // Promotion link record
  if (urls.primaryUrl) {
    promotionLinks.push({
      brandId: meta.id,
      brandSlug: meta.slug,
      brandName: meta.displayName || cur.rawName,
      url: urls.primaryUrl,
      candidateUrls: urls.candidateUrls,
      couponCode: coupon.code,
      couponNote: coupon.note,
      isPrimaryRecommended: cur.rawName === '光速云',
      commercialOrder: meta.commercialOrder,
      status: isHistorical ? 'Historical' : 'Commercial',
      rel: 'nofollow sponsored noopener',
      target: '_blank',
      disclosure: '含推广链接，通过链接注册可能为本站带来佣金。商业展示顺序不代表客观性能或安全排名。',
    });
  }

  // Risk & notes
  const riskNotes = [];
  if (isHistorical) riskNotes.push('历史归档品牌（2026-08-09），不默认作为当前在售服务推荐，历史入口与价格不得直接视为当前有效。');
  if (brandPackages.length === 0) riskNotes.push('当前档案未提供完整套餐表，仅记录入门折算或单档规格，不能自动推算实际付款金额。');
  if (clientMode.mode === 'exclusive-only') riskNotes.push('仅提供专属客户端登录使用，不提供第三方订阅链接（无法直接导入 Clash/Shadowrocket）。');
  if (cur.rawName === '快狸') riskNotes.push('Clash/Shadowrocket 仅限一次性订阅；年付 30GB 档原文未注明流量重置周期。');
  if (cur.rawName === '小明 Cloud') riskNotes.push('365天-600G 与 365天-2000G 为 1 年总流量，而非每月重置。');
  if (cur.rawName === '速界') riskNotes.push('资料明确提示 AI 可用性受 IP、地区与平台规则影响，不承诺永久稳定支持。');
  riskNotes.push('机场服务存在线路波动、域名更换或运营中断风险，首次选购建议优先验证短周期小额方案。');

  riskRecords.push({
    brandId: meta.id,
    brandSlug: meta.slug,
    brandName: meta.displayName || cur.rawName,
    status: isHistorical ? 'historical' : 'active',
    notes: riskNotes,
  });

  const brandObj = {
    id: meta.id,
    slug: meta.slug,
    name: meta.displayName || cur.rawName,
    rawHeadingName: cur.rawName,
    commercialOrder: meta.commercialOrder,
    archiveOrder: cur.archiveOrder,
    originalArchiveNo: origArchiveMatch ? origArchiveMatch[1] : String(cur.archiveOrder).padStart(2, '0'),
    status: isHistorical ? 'historical' : 'active',
    operatingSince: operatingMatch ? `${operatingMatch[1]}年` : '待核实',
    accentColor: meta.accent,
    affiliateUrl: urls.primaryUrl,
    candidateUrls: urls.candidateUrls,
    couponCode: coupon.code,
    couponNote: coupon.note,
    protocols: protocols.length ? protocols : ['待核实'],
    routeType,
    clientMode,
    entryPriceSummary,
    minMonthlyCny: minMonthly,
    minAnnualCny: minAnnual,
    packageCount: brandPackages.length,
    hasPackageTable: brandPackages.length > 0,
    hasMeasuredSpeedtest: perfRecord.hasMeasuredScreenshot,
    hasUserProvidedSpeedtest: Boolean(perfRecord.userProvidedTextRecord),
    features: features.slice(0, 8),
    intro,
    evidenceStatus: isHistorical ? 'Historical' : (perfRecord.hasMeasuredScreenshot ? 'Measured + Vendor Data' : 'Vendor Data'),
    source: cur.rawName === '光速云' ? '推广机场品牌清单.txt (2026-12-02) + 主推光速云品牌信息.txt (2026-11-30)' : '推广机场品牌清单.txt (2026-12-02)',
    updatedAt: isHistorical ? '2026-08-09' : '2026-12-02',
  };

  brands.push(brandObj);
}

// Price history & conflicts
priceHistory.push(
  {
    id: 'hist-weifeng',
    brandId: 'brand-04',
    brandSlug: 'weifengwangluo',
    brandName: '微风网络',
    type: 'summary-conflict',
    historicalValue: '7元/月 50GB（旧摘要）',
    currentRecord: '清风 ¥137/年（100GB/月，折合约 ¥11.42/月）；乘风 ¥27/月（200GB/月）',
    status: 'Historical',
    recordedAt: '2026-12-02',
    note: '旧摘要作为历史记录保留，不覆盖最新详细套餐表。',
  },
  {
    id: 'hist-yinxingren',
    brandId: 'brand-08',
    brandSlug: 'yinxingren',
    brandName: '隐形人',
    type: 'summary-conflict',
    historicalValue: '100GB/月（旧摘要）；优惠码候选 yxr888 / moon80',
    currentRecord: '白银纪元 ¥24/月（144GB/月）；星耀风暴 ¥109/年（80GB/月）',
    status: 'Conflicted',
    recordedAt: '2026-12-02',
    note: '旧摘要流量与详细表不同，优惠码适用范围待进一步核实。',
  },
  {
    id: 'hist-u1s1',
    brandId: 'brand-09',
    brandSlug: 'u1s1',
    brandName: 'U1S1',
    type: 'package-removed',
    historicalValue: '1000GB 一次性套餐（旧介绍提及）',
    currentRecord: '详细套餐表无对应记录（仅记录4档月付及1档年付）',
    status: 'Historical',
    recordedAt: '2026-12-02',
    note: '暂不作为在售套餐展示。',
  },
  {
    id: 'hist-lingmao',
    brandId: 'brand-17',
    brandSlug: 'lingmaowangluo',
    brandName: '灵猫网络',
    type: 'summary-conflict',
    historicalValue: '19元/月（旧摘要）',
    currentRecord: '灵猫·月付Small ¥25/月（150GB/月）；年付小包 ¥85/年（45GB/月）',
    status: 'Historical',
    recordedAt: '2026-12-02',
    note: '旧摘要作为历史记录保留。',
  },
  {
    id: 'hist-firefly',
    brandId: 'brand-15',
    brandSlug: 'firefly',
    brandName: 'Firefly',
    type: 'historical-cycles',
    historicalValue: '2026-08-09 季付/半年付/年付/两年付/三年付多周期表 + 候选链接B',
    currentRecord: 'Lite ¥25/月起，年付版 ¥96/年（60GB/月）',
    status: 'Historical',
    recordedAt: '2026-08-09',
    note: '多周期历史表保留供查验，不默认作为当前在售。',
  },
  {
    id: 'hist-yuzhouyun',
    brandId: 'brand-16',
    brandSlug: 'yuzhouyun',
    brandName: '宇宙云',
    type: 'historical-brand',
    historicalValue: '¥96/年起（2026-08-09 历史记录，月流量未确定）',
    currentRecord: '档案状态：historical',
    status: 'Historical',
    recordedAt: '2026-08-09',
    note: '不以历史起价参与当前价格排行榜。',
  },
  {
    id: 'hist-lingdongyun',
    brandId: 'brand-31',
    brandSlug: 'lingdongyun',
    brandName: '灵动云',
    type: 'historical-brand',
    historicalValue: '2026-08-09 历史档案（月付¥20起及多周期/一次性包）+ 2026-07-20/21 第三方摘要',
    currentRecord: '档案状态：historical',
    status: 'Historical',
    recordedAt: '2026-08-09',
    note: '历史推广入口与价格不得默认当前有效。',
  },
  {
    id: 'hist-langwang',
    brandId: 'brand-32',
    brandSlug: 'langwang',
    brandName: '浪网',
    type: 'historical-brand',
    historicalValue: '2026-08-09 历史档案（进阶¥70/月起，入门档流量缺失）',
    currentRecord: '档案状态：historical',
    status: 'Historical',
    recordedAt: '2026-08-09',
    note: '历史档案保留，不可伪装成在售服务。',
  },
  {
    id: 'hist-edgenova',
    brandId: 'brand-33',
    brandSlug: 'edgenova',
    brandName: '边缘节点 EdgeNova',
    type: 'historical-brand',
    historicalValue: '2026-08-09 历史档案（限时月付¥15/72GB起）',
    currentRecord: '档案状态：historical',
    status: 'Historical',
    recordedAt: '2026-08-09',
    note: '历史档案保留，不纳入当前商业推荐。',
  }
);

// Evidence records
evidenceRecords.push(
  {
    id: 'ev-speedtest-2026-08-11',
    title: '16个机场测速实测资料包（2026-08-11）',
    type: 'Measured',
    reviewStatus: 'review-required',
    recordedAt: '2026-08-11',
    source: '机场测速实测资料包_2026-08-11_发布整理版_V2.zip',
    limitations: speedManifest.commonLimitations,
  },
  {
    id: 'ev-gsy-2026-08-19',
    title: '光速云测试图与解锁原图（5张）',
    type: 'User Provided',
    reviewStatus: 'review-required',
    recordedAt: '2026-08-19',
    source: '光速云测试图解锁图/*.jpg',
    files: fs.existsSync(GSY_IMAGES_DIR) ? fs.readdirSync(GSY_IMAGES_DIR).map((f) => `/evidence/guangsuyun/${f}`) : [],
    limitations: ['单次截图证据，需结合测试时间、地区和具体节点评估，不代表所有时段稳定。'],
  },
  {
    id: 'ev-text-speed-2026-10-19',
    title: '品牌档案历史测速文字表（2026-10-19 原文标注，非晚高峰）',
    type: 'User Provided',
    reviewStatus: 'verified-text-record',
    recordedAt: '2026-10-19',
    source: '推广机场品牌清单.txt',
    limitations: ['用户提供文字记录，原始测速机器日志未随文档附带，不作为独立客观排名依据。'],
  }
);

// Clients database (parsed & structured from 第三方代理客户端.txt + 10 priority entities)
const clients = [
  {
    id: 'client-clash-verge-rev',
    slug: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    category: 'GUI',
    core: 'Mihomo (Clash.Meta)',
    isPriority: true,
    platforms: ['Windows', 'macOS', 'Linux'],
    pricing: '免费开源',
    maintenanceStatus: '持续维护（GitHub 官方仓库）',
    officialUrl: 'https://github.com/clash-verge-rev/clash-verge-rev',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2', 'TUIC'],
    subscriptionFormats: ['Clash YAML', 'Mihomo YAML'],
    summary: '当前桌面端主流 Mihomo 内核图形界面客户端，支持订阅管理、规则分流、TUN 模式与覆写脚本，兼顾新手与进阶用户。',
    notes: 'macOS 安装需区分 Intel 与 Apple Silicon (arm64) 架构；Linux 提供 DEB/RPM/AppImage 格式。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-v2rayn',
    slug: 'v2rayn',
    name: 'v2rayN',
    category: 'GUI',
    core: 'Xray / sing-box / Mihomo 等多核心',
    isPriority: true,
    platforms: ['Windows', 'macOS', 'Linux'],
    pricing: '免费开源',
    maintenanceStatus: '持续维护（GitHub 官方仓库）',
    officialUrl: 'https://github.com/2dust/v2rayN',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'],
    subscriptionFormats: ['通用分享链接/Base64订阅', 'sing-box JSON', 'Clash YAML（多核心切换）'],
    summary: '老牌多协议桌面客户端，内置 Xray、sing-box 等多种核心切换，适合需要精细控制协议与节点测速的用户。',
    notes: 'Windows 下下载需区分是否自带 .NET 运行时或核心打包版本。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-v2rayng',
    slug: 'v2rayng',
    name: 'v2rayNG',
    category: 'GUI',
    core: 'Xray-core',
    isPriority: true,
    platforms: ['Android', 'HarmonyOS（兼容Android安装）'],
    pricing: '免费开源',
    maintenanceStatus: '持续维护（GitHub 官方仓库）',
    officialUrl: 'https://github.com/2dust/v2rayNG',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'],
    subscriptionFormats: ['Base64 订阅', '节点分享链接', '二维码'],
    summary: 'Android 端装机量极高的 Xray 系轻量客户端，支持主流节点链接与订阅导入，资源占用低。',
    notes: '分流规则配置较 Clash 系略显原始，适合追求轻便与 Xray 原生兼容的用户。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-flclash',
    slug: 'flclash',
    name: 'FlClash',
    category: 'GUI',
    core: 'Mihomo (Clash.Meta)',
    isPriority: true,
    platforms: ['Windows', 'Android', 'macOS', 'Linux'],
    pricing: '免费开源',
    maintenanceStatus: '持续维护（GitHub 官方仓库）',
    officialUrl: 'https://github.com/chen08209/FlClash',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML', 'Mihomo YAML'],
    summary: '基于 Flutter 与 Mihomo 内核的跨平台多端客户端，界面简洁一致，覆盖 Windows、Android、macOS 与 Linux。',
    notes: 'macOS 同样需注意芯片架构对应，适合希望电脑与手机界面操作统一的用户。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-hiddify',
    slug: 'hiddify',
    name: 'Hiddify',
    category: 'GUI',
    core: 'sing-box',
    isPriority: true,
    platforms: ['Windows', 'Android', 'iOS', 'macOS', 'Linux'],
    pricing: '免费开源',
    maintenanceStatus: '持续维护（GitHub 官方仓库）',
    officialUrl: 'https://github.com/hiddify/hiddify-app',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'],
    subscriptionFormats: ['sing-box', 'Clash', 'Base64 通用订阅'],
    summary: '多平台统一界面、原生多协议与自动选点客户端，对多种机场订阅格式兼容较好，适合新手快速导入。',
    notes: 'iOS 端在部分地区 App Store 可检索下载，也可通过官网/GitHub 查核对应分发渠道。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-karing',
    slug: 'karing',
    name: 'Karing',
    category: 'GUI',
    core: 'sing-box',
    isPriority: true,
    platforms: ['Windows', 'Android', 'iOS', 'macOS', 'Linux'],
    pricing: '免费（App Store / GitHub）',
    maintenanceStatus: '持续维护（GitHub / App Store）',
    officialUrl: 'https://github.com/KaringX/karing',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'],
    subscriptionFormats: ['Clash', 'sing-box', 'V2ray/Base64', 'Stash'],
    summary: '基于 sing-box 的全平台客户端，主打新手引导与多订阅整合管理，支持 iOS App Store 直接获取。',
    notes: '适合不想单独配置复杂分流规则的跨平台多设备用户。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-shadowrocket',
    slug: 'shadowrocket',
    name: 'Shadowrocket（小火箭）',
    category: 'GUI',
    core: '自研轻量代理引擎',
    isPriority: true,
    platforms: ['iOS', 'iPadOS', 'macOS (Apple Silicon)'],
    pricing: 'App Store 付费应用（美区约 $2.99，实际以商店地区为准）',
    maintenanceStatus: '持续维护（App Store）',
    officialUrl: 'https://apps.apple.com/us/app/shadowrocket/id932747118',
    protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'],
    subscriptionFormats: ['Base64 通用订阅', 'Clash 部分兼容', '节点分享链接'],
    summary: 'iOS/iPadOS 生态最常用的规则代理工具，支持订阅管理、流量日志与请求查看，几乎所有支持第三方订阅的机场均提供其教程。',
    notes: '中国区 App Store 未上架，通常需使用海外地区 Apple ID 购买正版，切勿轻信来历不明的共享账号。',
    warning: '付费软件：中国大陆区商店无上架；请通过正规海外 Apple ID 购买。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-stash',
    slug: 'stash',
    name: 'Stash',
    category: 'GUI',
    core: 'Clash 规则兼容引擎',
    isPriority: true,
    platforms: ['iOS', 'iPadOS', 'macOS'],
    pricing: 'App Store 付费应用（实际售价以商店地区为准）',
    maintenanceStatus: '持续维护（App Store）',
    officialUrl: 'https://stash.ws/',
    protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML', 'Stash 覆写规则'],
    summary: '专为苹果生态设计的 Clash 规则兼容客户端，支持策略组、覆写功能与 iCloud 配置同步。',
    notes: '与桌面端 Clash Verge Rev / FlClash 配置逻辑相通，适合苹果全家桶用户。',
    warning: 'App Store 付费应用，购买前确认所在商店区域与支持设备版本。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-sing-box',
    slug: 'sing-box',
    name: 'sing-box（官方 SFI / SFA / SFM）',
    category: 'Core',
    core: 'sing-box 原生内核及官方客户端',
    isPriority: true,
    platforms: ['Android (SFA)', 'iOS (SFI)', 'macOS (SFM)', 'Linux', 'Windows', 'OpenWrt', 'NAS'],
    pricing: '免费开源（官方客户端免费）',
    maintenanceStatus: '活跃开发（官方文档与 GitHub）',
    officialUrl: 'https://sing-box.sagernet.org/',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC'],
    subscriptionFormats: ['sing-box 原生 JSON（部分机场需转换）'],
    summary: '新一代高性能通用代理平台与内核，同时提供 Android (SFA)、iOS (SFI)、macOS (SFM) 官方轻量图形客户端。',
    notes: '部分机场仅下发 Clash YAML 而不直接提供 sing-box JSON，使用官方端前需确认机场或转换支持。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-openclash',
    slug: 'openclash',
    name: 'OpenClash',
    category: 'RouterPlugin',
    core: 'Mihomo / Clash Meta',
    isPriority: true,
    platforms: ['OpenWrt', 'NAS (Docker/旁路由)'],
    pricing: '免费开源',
    maintenanceStatus: '持续维护（GitHub）',
    officialUrl: 'https://github.com/vernesong/OpenClash',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML', 'Mihomo YAML'],
    summary: 'OpenWrt 软路由生态最成熟的 Clash/Mihomo 透明代理插件，适合家庭局域网全设备接管、策略分流与 DNS 管理。',
    notes: '安装前必须核查 OpenWrt 版本、CPU 架构（x86_64 / aarch64）、防火墙类型（fw4 nftables vs iptables）及内核依赖。',
    warning: '软路由插件配置不当易影响局域网 DNS 与联网，新手建议先备好回滚快照。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  // Non-priority additional clients from 第三方代理客户端.txt
  {
    id: 'client-clash-nyanpasu',
    slug: 'clash-nyanpasu',
    name: 'Clash Nyanpasu',
    category: 'GUI',
    core: 'Mihomo / Clash 多内核',
    isPriority: false,
    platforms: ['Windows', 'macOS', 'Linux'],
    pricing: '免费开源',
    maintenanceStatus: 'GitHub 开源项目',
    officialUrl: 'https://github.com/libnyanpasu/clash-nyanpasu',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML'],
    summary: '支持配置增强与多内核切换的桌面图形界面客户端。',
    notes: '适合偏好高自由度配置增强的桌面用户。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-clash-mi',
    slug: 'clash-mi',
    name: 'Clash Mi',
    category: 'GUI',
    core: 'Mihomo',
    isPriority: false,
    platforms: ['Windows', 'Android', 'iOS', 'macOS', 'Linux'],
    pricing: '免费（GitHub / App Store）',
    maintenanceStatus: '活跃维护',
    officialUrl: 'https://github.com/KaringX/clashmi',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML'],
    summary: '基于 Mihomo 内核的全平台轻量客户端，支持 Clash YAML 订阅。',
    notes: '覆盖桌面与移动端。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-mihomo-party',
    slug: 'mihomo-party',
    name: 'Mihomo Party',
    category: 'GUI',
    core: 'Mihomo',
    isPriority: false,
    platforms: ['Windows', 'macOS', 'Linux'],
    pricing: '免费开源',
    maintenanceStatus: '需单独核查当前维护状态',
    officialUrl: 'https://github.com/mihomo-party-org/mihomo-party',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML'],
    summary: '曾流行于历史教程中的 Mihomo 配置与分流客户端，适合历史教程对照和迁移场景。',
    notes: '资料提示应单独核实项目最新维护状态，不宜未经核实就标为首选客户端。',
    warning: '维护状态需单独核验，建议新装用户优先选择 Clash Verge Rev 或 FlClash。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-clash-meta-android',
    slug: 'clash-meta-for-android',
    name: 'Clash Meta for Android',
    category: 'GUI',
    core: 'Mihomo (Clash.Meta)',
    isPriority: false,
    platforms: ['Android'],
    pricing: '免费开源',
    maintenanceStatus: 'GitHub 开源项目',
    officialUrl: 'https://github.com/MetaCubeX/ClashMetaForAndroid',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash YAML'],
    summary: 'Android 端 Mihomo 系规则代理客户端，经典 Clash for Android 生态延续。',
    notes: '适合需要复杂策略组与覆写规则的安卓用户。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-nekobox-android',
    slug: 'nekobox-for-android',
    name: 'NekoBox for Android',
    category: 'GUI',
    core: 'sing-box',
    isPriority: false,
    platforms: ['Android'],
    pricing: '免费开源',
    maintenanceStatus: '维护资源有限（官方已提示）',
    officialUrl: 'https://github.com/MatsuriDayo/NekoBoxForAndroid',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'],
    subscriptionFormats: ['通用订阅', 'sing-box', 'Clash'],
    summary: 'sing-box 系安卓客户端，适合有一定基础的进阶用户。',
    notes: '官方项目已提示维护资源有限。',
    warning: '安全警示：官方特别警告不要使用 Google Play 上已被第三方控制的同名 NekoBox 版本。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-quantumult-x',
    slug: 'quantumult-x',
    name: 'Quantumult X（圈 X）',
    category: 'GUI',
    core: '自研规则引擎',
    isPriority: false,
    platforms: ['iOS', 'iPadOS', 'macOS (Apple Silicon)'],
    pricing: 'App Store 付费应用',
    maintenanceStatus: 'App Store 商业维护',
    officialUrl: 'https://apps.apple.com/us/app/quantumult-x/id1443988620',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS（部分兼容）'],
    subscriptionFormats: ['QX 订阅/节点列表'],
    summary: '强于规则分流、HTTP 请求重写、脚本与 DNS 自定义的苹果端高阶工具。',
    notes: '学习门槛较 Shadowrocket 更高，部分机场需开启 QX 转换或专用链接。',
    warning: '美区 App Store 付费应用。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-surge',
    slug: 'surge',
    name: 'Surge 5 / Surge Mac',
    category: 'GUI',
    core: 'Surge 高级网络调试引擎',
    isPriority: false,
    platforms: ['iOS', 'iPadOS', 'macOS'],
    pricing: '付费订阅/买断（含应用内购买）',
    maintenanceStatus: '商业持续维护',
    officialUrl: 'https://nssurge.com/',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'TUIC', 'Hysteria 2（新版）'],
    subscriptionFormats: ['Surge 配置（部分机场原生或需订阅转换）'],
    summary: '面向开发者与专业用户的高级网络代理、流量抓取分析与策略调试套件。',
    notes: '价格显著高于普通代理工具，适合对抓包调试与稳定后台有硬性要求的苹果用户。',
    warning: '含高价商业授权/内购，以官方定价为准。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-streisand',
    slug: 'streisand',
    name: 'Streisand',
    category: 'GUI',
    core: 'libxray / sing-box',
    isPriority: false,
    platforms: ['iOS', 'iPadOS'],
    pricing: 'App Store 免费（部分高级功能可选）',
    maintenanceStatus: 'App Store 维护',
    officialUrl: 'https://apps.apple.com/us/app/streisand/id6450534064',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Hysteria 2', 'Shadowsocks'],
    subscriptionFormats: ['通用订阅', '节点链接'],
    summary: '支持 VLESS、VMess、Trojan、Hysteria 等现代协议的 iOS 轻量客户端。',
    notes: '常作为 Shadowrocket 的免费替代方案讨论。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-v2raya',
    slug: 'v2raya',
    name: 'v2rayA',
    category: 'RouterPlugin',
    core: 'Xray / v2ray-core',
    isPriority: false,
    platforms: ['Linux', 'OpenWrt', 'NAS (Docker)'],
    pricing: '免费开源',
    maintenanceStatus: 'GitHub 开源维护',
    officialUrl: 'https://github.com/v2rayA/v2rayA',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks'],
    subscriptionFormats: ['通用订阅', 'Clash 部分兼容'],
    summary: '提供 Web 控制界面的透明代理客户端，适合无桌面环境的 Linux 服务器、NAS Docker 与轻量网关。',
    notes: '可通过浏览器远程管理节点与透明代理规则。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-passwall2',
    slug: 'passwall2',
    name: 'PassWall2',
    category: 'RouterPlugin',
    core: 'Xray / sing-box',
    isPriority: false,
    platforms: ['OpenWrt'],
    pricing: '免费开源',
    maintenanceStatus: 'GitHub 开源维护',
    officialUrl: 'https://github.com/xiaorouji/openwrt-passwall2',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'],
    subscriptionFormats: ['通用订阅', '节点分享链接'],
    summary: '基于 Xray/sing-box 的 OpenWrt 透明代理与访问控制插件，分流规则清晰。',
    notes: '安装前需核查 OpenWrt 固件架构与内核模块依赖。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-nikki',
    slug: 'nikki',
    name: 'Nikki',
    category: 'RouterPlugin',
    core: 'Mihomo',
    isPriority: false,
    platforms: ['OpenWrt'],
    pricing: '免费开源',
    maintenanceStatus: 'GitHub 开源维护',
    officialUrl: 'https://github.com/nikkinikki-org/OpenWrt-nikki',
    protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'],
    subscriptionFormats: ['Clash / Mihomo YAML'],
    summary: '面向新版 OpenWrt 的 Mihomo 透明代理与策略管理插件。',
    notes: '官方项目明确要求 OpenWrt 24.10 及以上版本，低版本固件勿强行安装。',
    warning: '版本门槛：明确要求 OpenWrt 24.10 及以上。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-homeproxy',
    slug: 'homeproxy',
    name: 'HomeProxy',
    category: 'RouterPlugin',
    core: 'sing-box',
    isPriority: false,
    platforms: ['OpenWrt'],
    pricing: '免费开源',
    maintenanceStatus: 'GitHub 开源维护',
    officialUrl: 'https://github.com/immortalwrt/homeproxy',
    protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2'],
    subscriptionFormats: ['sing-box / 节点链接'],
    summary: '基于 sing-box 与原生 LuCI/fw4 的轻量路由代理插件，常见于 ImmortalWrt / OpenWrt 23.05+。',
    notes: '需确认固件包管理器（opkg/apk）与防火墙版本。',
    warning: null,
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt (2026-10-19)',
  },
  {
    id: 'client-exclusive-vendor',
    slug: 'vendor-exclusive-app',
    name: '机场专属客户端（通用分类）',
    category: 'Exclusive',
    core: '各品牌定制封装（通常内置内核）',
    isPriority: false,
    platforms: ['Windows', 'Android', 'iOS', 'macOS'],
    pricing: '随对应机场套餐提供',
    maintenanceStatus: '取决于各品牌自身维护',
    officialUrl: null,
    protocols: ['由机场服务端统一下发'],
    subscriptionFormats: ['账号密码登录（部分品牌不提供第三方订阅链接）'],
    summary: '由机场服务商直接提供的桌面/移动端登录即用程序，减少新手导订阅门槛，但通常牺牲了自定义分流与多机场合并能力。',
    notes: '如隐形人、飞猫云、灵猫网络、SOGO云、闪跃、全球云、Firefly 均在档案中主打专属客户端；光速云等则同时提供自研端与第三方订阅。',
    warning: '仅支持专属端而不提供订阅链接的品牌无法在 OpenWrt 软路由或第三方 Clash 客户端中使用。',
    lastChecked: '2026-12-05',
    source: '第三方代理客户端.txt + 推广机场品牌清单.txt',
  },
];

const protocols = [
  {
    id: 'proto-vless',
    name: 'VLESS (+ Reality / TLS)',
    category: 'Protocol',
    characteristics: '轻量无多余加密头、支持 XTLS/Reality 抗特征探测',
    usedByCount: brands.filter((b) => b.protocols.includes('VLESS') || b.protocols.includes('VLESS-Reality')).length,
    note: '当前本站品牌库中最常见的新一代主流协议（如光速云、大佬云、速界、一翻云等均有记录）。',
  },
  {
    id: 'proto-ss',
    name: 'Shadowsocks (AEAD / 2022)',
    category: 'Protocol',
    characteristics: '结构简洁、路由器与嵌入式设备硬件开销低、广泛配合专线中转使用',
    usedByCount: brands.filter((b) => b.protocols.includes('Shadowsocks')).length,
    note: '在 2026-08-11 测速截图中共有 15 家显示 Shadowsocks 传输表现。',
  },
  {
    id: 'proto-trojan',
    name: 'Trojan',
    category: 'Protocol',
    characteristics: '伪装标准 HTTPS/TLS 流量形态，兼容性广',
    usedByCount: brands.filter((b) => b.protocols.includes('Trojan')).length,
    note: '在唯兔云、全球云等品牌资料中有记录。',
  },
  {
    id: 'proto-hysteria2',
    name: 'Hysteria 2',
    category: 'Protocol',
    characteristics: '基于 QUIC 的暴力拥塞控制协议，在弱网与高丢包环境下吞吐优势明显（需注意部分运营商 UDP QoS）',
    usedByCount: brands.filter((b) => b.protocols.includes('Hysteria 2')).length,
    note: '在一翻云等品牌资料中有记录。',
  },
  {
    id: 'proto-vmess',
    name: 'VMess',
    category: 'Protocol',
    characteristics: 'V2Ray 早期经典协议，支持 AEAD 加密',
    usedByCount: brands.filter((b) => b.protocols.includes('VMess')).length,
    note: '新开机场正逐步被 VLESS 与 Trojan 替代，但主流客户端均保持兼容。',
  },
];

const routes = [
  {
    id: 'route-iepl',
    name: 'IEPL（国际以太网专线）',
    layer: 'L2 运营商内网跨境传输',
    schematicNote: '原理示意：用户设备 → 国内 BGP 入口 → IEPL 运营商内网跨境 → 海外落地出口 → 目标服务',
    caveat: '是否实际使用真 IEPL 专线无法仅靠客户端单次测速截图验证，本站仅记录品牌资料声明并标注为 Vendor Data。',
  },
  {
    id: 'route-iplc',
    name: 'IPLC（国际私有租用线路）',
    layer: '点对点内网专线',
    schematicNote: '原理示意：用户设备 → 入口节点 → 物理私有链路直达海外对端 → 落地出口',
    caveat: '带宽与专线成本高，通常按流量计费或限制大并发，实际体验受入口稳定性与落地质量共同影响。',
  },
  {
    id: 'route-bgp',
    name: 'BGP 智能调度 / 公网中转',
    layer: '多线骨干网路由优化',
    schematicNote: '原理示意：用户设备 → 多线 BGP 接入点 → 公网优化路径或中转跳转 → 海外节点',
    caveat: '公网中转在敏感时期与晚高峰更依赖上游骨干质量，需结合多时段观测。',
  },
];

const contentRelations = brands.map((b) => ({
  brandId: b.id,
  brandSlug: b.slug,
  brandUrl: `/brands/${b.slug}/`,
  relatedGuides: ['/guides/beginner-buying-guide/', '/guides/subscription-setup/'],
  relatedTools: ['/compare/', '/pricing/', '/tools/'],
  relatedReviews: b.slug === 'guangsuyun' ? ['/reviews/guangsuyun-deep-review/', '/reviews/speedtest-batch-2026-08-11/'] : (b.hasMeasuredSpeedtest ? ['/reviews/speedtest-batch-2026-08-11/'] : ['/reviews/']),
}));

const auditMeta = {
  generatedAt: new Date().toISOString(),
  totalBrands: brands.length,
  commercialSlotsCount: brands.filter((b) => b.commercialOrder !== null).length,
  historicalBrandsCount: brands.filter((b) => b.status === 'historical').length,
  activeBrandsCount: brands.filter((b) => b.status === 'active').length,
  missingPackageTableBrands: brands.filter((b) => !b.hasPackageTable).map((b) => b.name),
  commercialHeaderDiscrepancy: {
    status: 'pending-confirmation',
    note: '推广机场品牌清单.txt 顶部标题写为「第一主推＋12家重点推荐」（13家），但编号列表实际列出14个商业展示位（含11.光年梯、12.快狸、13.二猫云、14.小明 Cloud）。工程暂按明确14个编号位建立 commercialOrder。',
  },
};

const filesToWrite = {
  'brands.json': brands,
  'packages.json': packages,
  'price_history.json': priceHistory,
  'promotion_links.json': promotionLinks,
  'clients.json': clients,
  'protocols.json': protocols,
  'routes.json': routes,
  'performance_tests.json': performanceTests,
  'streaming_tests.json': streamingTests,
  'evidence.json': evidenceRecords,
  'risk_records.json': riskRecords,
  'content_relations.json': contentRelations,
  'audit_meta.json': auditMeta,
};

for (const [filename, data] of Object.entries(filesToWrite)) {
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(data, null, 2), 'utf8');
}

console.log(`Built ${Object.keys(filesToWrite).length} JSON data files in docs/data/`);
console.log(`Brands: ${brands.length}, Packages: ${packages.length}, Clients: ${clients.length}`);
