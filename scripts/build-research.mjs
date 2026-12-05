import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'docs/data');
const RESEARCH_DIR = path.resolve(process.cwd(), 'research');

const brands = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'brands.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'clients.json'), 'utf8'));

function csvEscape(val) {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const keywordRows = [];
const seenPrimary = new Set();

function addRow(row) {
  if (seenPrimary.has(row.primaryKeyword)) return;
  seenPrimary.add(row.primaryKeyword);
  keywordRows.push({
    ...row,
    lastChecked: '2026-12-05',
    searchVolume: '未取得',
  });
}

// 1. Core commercial & hub queries (35+)
const coreQueries = [
  ['2026好用机场推荐', '好用机场|2026稳定机场推荐|机场推荐清单', '商业调研', '寻找主力机场的用户', '/recommend/', '商业推荐专题', 'C01', 'hub-recommend', '光速云|暮光加速|飞猫云', '/brands/|/compare/|/tools/', '进入选机场助手', 'P0', 'published'],
  ['机场排行2026', '机场排行榜|国内机场排名|机场对比', '商业调研', '对比多家机场的新老用户', '/recommend/', '商业推荐专题', 'C01', 'hub-recommend', '光速云|微风网络|星岛梦', '/reviews/speedtest-batch-2026-08-11/|/compare/', '查看客观与商业分离说明', 'P0', 'published'],
  ['稳定机场推荐', '晚高峰稳定机场|长期稳定机场|老牌机场', '商业调研', '远程办公与高频使用者', '/recommend/', '商业推荐专题', 'C01', 'hub-recommend', '光速云|星岛梦|唯兔云', '/reviews/|/network/', '查看历史测速与线路资料', 'P0', 'published'],
  ['高性价比机场', '性价比高的机场|平价IEPL机场|20元左右机场', '商业调研', '预算敏感但重稳定的用户', '/pricing/', '价格专题', 'C03', 'hub-pricing', '光速云|飞猫云|微风网络|U1S1', '/tools/|/compare/', '使用成本计算器', 'P0', 'published'],
  ['便宜机场推荐', '百元以内年付机场|低价机场|学生党机场', '商业调研', '轻量查询与备用需求用户', '/pricing/', '价格专题', 'C03', 'hub-pricing', '光速云|飞猫云|大佬云|小明 Cloud', '/risk/|/compare/', '核对年付总价与月重置规则', 'P0', 'published'],
  ['机场品牌数据库', '33家机场大全|机场实体库|机场参数查询', '商业调研', '需要系统检索与查验的用户', '/brands/', '品牌库枢纽', 'C02', 'hub-brands', '全部33家品牌', '/compare/|/tools/', '筛选品牌库', 'P0', 'published'],
  ['机场套餐价格计算', '机场年付折算|机场流量单价计算|不限时套餐对比', '工具交互', '精算每GB成本的用户', '/pricing/', '工具+专题', 'C03', 'tool-calculator', '光速云|暮光加速|一翻云', '/compare/|/brands/guangsuyun/', '打开成本计算器', 'P0', 'published'],
  ['机场横向对比工具', '机场参数比较|两家机场怎么选|机场对比表', '工具交互', '多候选品牌决策者', '/compare/', '工具+专题', 'C08', 'tool-comparator', '光速云|暮光加速|飞猫云|唯兔云', '/brands/|/reviews/', '加入横向比较', 'P0', 'published'],
  ['智能选机场助手', '根据预算选机场|新手机场筛选器|Clash机场筛选', '工具交互', '不知如何下手的新手', '/tools/', '工具中心', 'C08', 'tool-selector', '14家商业推荐品牌', '/recommend/|/guides/beginner-buying-guide/', '运行选机场助手', 'P0', 'published'],
  ['不限时一次性机场套餐', '永久流量机场|不限时流量包|备用机场推荐', '商业调研', '低频或备用防失联用户', '/pricing/', '价格专题', 'C03', 'hub-pricing', '光速云|暮光加速|一翻云|星岛梦', '/brands/guangsuyun/|/compare/', '筛选一次性套餐', 'P0', 'published'],
  ['机场测速报告2026', '机场测速实测|机场节点速度对比|测速图解读', '商业调研', '关注实测证据的严谨用户', '/reviews/speedtest-batch-2026-08-11/', '评测报告', 'C04', 'review-batch', '16家有截图品牌', '/reviews/|/tools/', '查看原始测速图与局限', 'P0', 'published'],
  ['光速云深度评测', '光速云怎么样|光速云2026评测|光速云实测', '商业调研', '重点考察光速云的用户', '/reviews/guangsuyun-deep-review/', '深度评测', 'C04', 'review-gsy', '光速云', '/brands/guangsuyun/|/pricing/', '查看光速云7档套餐与优惠码AMM', 'P0', 'published'],
  ['新手购买机场指南', '第一次买机场怎么选|防踩坑指南|月付还是年付', '信息型', '初次接触代理的新手', '/guides/beginner-buying-guide/', '使用指南', 'C01', 'guide-beginner', '光速云|飞猫云', '/risk/|/clients/', '阅读选购清单', 'P1', 'published'],
  ['机场订阅导入教程', '订阅链接怎么用|Clash导入订阅|小火箭订阅教程', '信息型', '刚购买不知如何配置的用户', '/guides/subscription-setup/', '使用指南', 'C05', 'guide-sub', '光速云|速界|小明 Cloud', '/clients/|/troubleshooting/', '选择对应系统客户端', 'P1', 'published'],
  ['代理客户端大全2026', '机场客户端下载|科学上网软件推荐|Clash客户端', '信息型', '全平台装机需求用户', '/clients/', '客户端枢纽', 'C05', 'hub-clients', 'Clash Verge Rev|v2rayN|Shadowrocket', '/guides/subscription-setup/', '按系统检索客户端', 'P0', 'published'],
  ['IEPL和IPLC有什么区别', '机场专线是什么意思|BGP中转和专线区别|防QoS原理', '信息型', '想搞懂线路成本的用户', '/network/', '网络百科', 'C06', 'hub-network', '光速云|微风网络|一翻云', '/reviews/|/brands/', '查看线路架构示意', 'P1', 'published'],
  ['VLESS和Shadowsocks区别', 'VLESS Reality原理|Trojan和Hysteria2对比|机场协议选择', '信息型', '进阶配置用户', '/network/', '网络百科', 'C06', 'hub-network', '光速云|一翻云|唯兔云', '/clients/', '对照客户端协议支持', 'P1', 'published'],
  ['AI工具机场与流媒体指南', 'ChatGPT机场要求|Claude解锁机场|Netflix和TikTok节点', '商业调研', 'AI办公与流媒体重度用户', '/ai/', 'AI与流媒体专题', 'C07', 'hub-ai', '光速云|速界|暮光加速', '/troubleshooting/|/compare/', '查询9大平台状态矩阵', 'P0', 'published'],
  ['机场跑路风险与历史品牌查询', '怎么防机场跑路|历史停运机场查询|大额年付风险', '信息型', '关注资金与可用性安全的读者', '/risk/', '风险与历史档案', 'C08', 'hub-risk', '宇宙云|灵动云|浪网|边缘节点', '/guides/beginner-buying-guide/', '查询历史档案记录', 'P1', 'published'],
  ['机场连不上故障排查', '订阅更新失败怎么办|ChatGPT提示不支持地区|晚高峰卡顿排查', '信息型', '遇到断连或报错的在用客户', '/troubleshooting/', '排障手册', 'C08', 'hub-troubleshoot', '全部兼容客户端', '/clients/|/ai/', '按症状排查', 'P1', 'published'],
  ['机场和传统VPN有什么区别', 'VPN和机场哪个好用|海外VPN对比中文机场|代理工具差异', '信息型', '分不清VPN与机场的新用户', '/guides/', '知识专题', 'C01', 'hub-guides', '无特定品牌', '/network/|/clients/', '了解订阅生态差异', 'P1', 'published'],
];

for (const q of coreQueries) {
  addRow({
    primaryKeyword: q[0],
    secondaryKeywords: q[1],
    searchIntent: q[2],
    targetUser: q[3],
    targetUrl: q[4],
    contentType: q[5],
    parentHub: q[6],
    entityId: q[7],
    relatedBrands: q[8],
    internalLinks: q[9],
    cta: q[10],
    priority: q[11],
    publishStatus: q[12],
  });
}

// 2. Per-brand keyword mapping (5 distinct intents per brand × 33 = 165 rows)
for (const b of brands) {
  const url = `/brands/${b.slug}/`;
  const isHist = b.status === 'historical';
  const prio = b.commercialOrder === 1 ? 'P0' : (b.commercialOrder ? 'P1' : 'P2');

  addRow({
    primaryKeyword: `${b.name}怎么样`,
    secondaryKeywords: `${b.name}评测|${b.name}好用吗|${b.name}稳定吗`,
    searchIntent: isHist ? '信息型' : '商业调研',
    targetUser: isHist ? '核查历史品牌状态的用户' : `考察${b.name}的潜在购买者`,
    targetUrl: url,
    contentType: '品牌档案页',
    parentHub: 'C02',
    entityId: b.id,
    relatedBrands: b.name,
    internalLinks: '/brands/|/compare/|/recommend/',
    cta: isHist ? '查看历史档案与替代说明' : `查看${b.name}完整档案`,
    priority: prio,
    publishStatus: 'published',
  });

  addRow({
    primaryKeyword: `${b.name}套餐价格`,
    secondaryKeywords: `${b.name}多少钱一个月|${b.name}收费标准|${b.name}流量套餐`,
    searchIntent: '商业调研',
    targetUser: `核算${b.name}套餐预算的用户`,
    targetUrl: url,
    contentType: '品牌档案页',
    parentHub: 'C02',
    entityId: b.id,
    relatedBrands: b.name,
    internalLinks: '/pricing/|/compare/',
    cta: '进入价格成本计算器',
    priority: prio,
    publishStatus: 'published',
  });

  addRow({
    primaryKeyword: `${b.name}官网入口`,
    secondaryKeywords: `${b.name}注册链接|${b.name}最新网址|${b.name}优惠码`,
    searchIntent: '导航型',
    targetUser: `查找${b.name}核实链接的用户`,
    targetUrl: url,
    contentType: '品牌档案页',
    parentHub: 'C02',
    entityId: b.id,
    relatedBrands: b.name,
    internalLinks: '/brands/|/risk/',
    cta: isHist ? '查看历史归档提示' : '查看核实入口与优惠码',
    priority: prio,
    publishStatus: 'published',
  });

  addRow({
    primaryKeyword: `${b.name}支持Clash吗`,
    secondaryKeywords: `${b.name}客户端下载|${b.name}订阅链接|${b.name}小火箭`,
    searchIntent: '信息型',
    targetUser: `确认${b.name}设备与软件兼容的用户`,
    targetUrl: url,
    contentType: '品牌档案页',
    parentHub: 'C02',
    entityId: b.id,
    relatedBrands: b.name,
    internalLinks: '/clients/|/guides/subscription-setup/',
    cta: '核对客户端支持策略',
    priority: 'P2',
    publishStatus: 'published',
  });

  addRow({
    primaryKeyword: `${b.name}测速与AI解锁`,
    secondaryKeywords: `${b.name}能用ChatGPT吗|${b.name}Netflix解锁|${b.name}延迟`,
    searchIntent: '商业调研',
    targetUser: `关注${b.name}性能与解锁记录的用户`,
    targetUrl: url,
    contentType: '品牌档案页',
    parentHub: 'C02',
    entityId: b.id,
    relatedBrands: b.name,
    internalLinks: '/ai/|/reviews/speedtest-batch-2026-08-11/',
    cta: '查看测速证据与矩阵',
    priority: 'P2',
    publishStatus: 'published',
  });
}

// 3. Per-client & OS queries (30+ rows)
const osQueries = [
  ['Windows机场客户端推荐', 'Windows代理软件|电脑梯子软件|Win11 Clash', '信息型', 'Windows 桌面用户', '/clients/', '客户端专题', 'C05', 'os-windows'],
  ['Android安卓代理客户端', '安卓机场软件|安卓v2rayNG与FlClash|手机代理工具', '信息型', 'Android 手机用户', '/clients/', '客户端专题', 'C05', 'os-android'],
  ['iOS小火箭与Stash购买使用', 'iPhone机场软件|iPad代理客户端|美区App Store下载', '信息型', 'iPhone/iPad 用户', '/clients/', '客户端专题', 'C05', 'os-ios'],
  ['macOS苹果电脑代理客户端', 'M1/M2/M3芯片Clash下载|Mac机场软件|Apple Silicon代理', '信息型', 'Mac 用户', '/clients/', '客户端专题', 'C05', 'os-macos'],
  ['Linux代理客户端下载', 'Ubuntu Clash Verge|Linux v2rayA|AppImage/DEB代理软件', '信息型', 'Linux 开发者', '/clients/', '客户端专题', 'C05', 'os-linux'],
  ['OpenWrt软路由机场插件', 'OpenClash配置|PassWall2与Nikki区别|HomeProxy教程', '信息型', '家庭软路由玩家', '/clients/', '客户端专题', 'C05', 'os-openwrt'],
];

for (const oq of osQueries) {
  addRow({
    primaryKeyword: oq[0],
    secondaryKeywords: oq[1],
    searchIntent: oq[2],
    targetUser: oq[3],
    targetUrl: oq[4],
    contentType: oq[5],
    parentHub: oq[6],
    entityId: oq[7],
    relatedBrands: '支持第三方订阅的品牌',
    internalLinks: '/guides/subscription-setup/|/troubleshooting/',
    cta: '使用客户端查询器',
    priority: 'P1',
    publishStatus: 'published',
  });
}

for (const c of clients.filter((x) => x.isPriority)) {
  const curl = `/clients/${c.slug}/`;
  addRow({
    primaryKeyword: `${c.name}下载与官方地址`,
    secondaryKeywords: `${c.name}官网|${c.name}最新GitHub|${c.name}安全下载`,
    searchIntent: '导航型',
    targetUser: `寻找${c.name}正版安装包的用户`,
    targetUrl: curl,
    contentType: '客户端详情页',
    parentHub: 'C05',
    entityId: c.id,
    relatedBrands: '支持通用订阅的机场',
    internalLinks: '/clients/|/guides/subscription-setup/',
    cta: '查看官方地址与平台清单',
    priority: 'P1',
    publishStatus: 'published',
  });

  addRow({
    primaryKeyword: `${c.name}使用教程与订阅配置`,
    secondaryKeywords: `${c.name}怎么导入订阅|${c.name}分流设置|${c.name}支持哪些协议`,
    searchIntent: '信息型',
    targetUser: `正在配置${c.name}的用户`,
    targetUrl: curl,
    contentType: '客户端详情页',
    parentHub: 'C05',
    entityId: c.id,
    relatedBrands: '光速云|速界|小明 Cloud',
    internalLinks: '/guides/subscription-setup/|/troubleshooting/',
    cta: '查看订阅与排障步骤',
    priority: 'P1',
    publishStatus: 'published',
  });
}

// Extra Guangsuyun specific queries
const gsyExtras = [
  ['光速云优惠码AMM怎么用', '光速云折扣码|光速云新人优惠|光速云年付折扣', '导航型', '准备注册光速云的新用户', '/brands/guangsuyun/', '品牌档案页', 'C02', 'brand-01'],
  ['光速云99元轻量版值得买吗', '光速云轻量版69GB|光速云8元一月|光速云入门套餐', '商业调研', '轻量办公与入门用户', '/reviews/guangsuyun-deep-review/', '深度评测', 'C04', 'review-gsy'],
  ['光速云147元永久套餐评测', '光速云致敬斯诺克147|光速云247GB一次性|光速云不限时', '商业调研', '低频备用流量用户', '/reviews/guangsuyun-deep-review/', '深度评测', 'C04', 'review-gsy'],
  ['光速云和暮光加速哪个好', '光速云对比暮光加速|光速云vs飞猫云|25元档机场对比', '商业调研', '在头部商业推荐间犹豫的用户', '/compare/', '对比工具', 'C08', 'tool-comparator'],
];

for (const g of gsyExtras) {
  addRow({
    primaryKeyword: g[0],
    secondaryKeywords: g[1],
    searchIntent: g[2],
    targetUser: g[3],
    targetUrl: g[4],
    contentType: g[5],
    parentHub: g[6],
    entityId: g[7],
    relatedBrands: '光速云',
    internalLinks: '/brands/guangsuyun/|/pricing/',
    cta: '查看光速云完整方案',
    priority: 'P0',
    publishStatus: 'published',
  });
}

const kwHeader = 'primaryKeyword,secondaryKeywords,searchIntent,targetUser,targetUrl,contentType,parentHub,entityId,relatedBrands,internalLinks,cta,priority,publishStatus,lastChecked,searchVolume';
const kwCsv = [kwHeader, ...keywordRows.map((r) => [
  r.primaryKeyword, r.secondaryKeywords, r.searchIntent, r.targetUser, r.targetUrl,
  r.contentType, r.parentHub, r.entityId, r.relatedBrands, r.internalLinks,
  r.cta, r.priority, r.publishStatus, r.lastChecked, r.searchVolume
].map(csvEscape).join(','))].join('\n');

fs.writeFileSync(path.join(RESEARCH_DIR, 'keyword-map.csv'), '\uFEFF' + kwCsv, 'utf8');

// Internal link map
const linkRows = [
  ['/', '/recommend/', '商业推荐总览与14家展示顺序', '首页转化分流'],
  ['/', '/brands/', '进入33家品牌统一数据库', '首页数据资产入口'],
  ['/', '/brands/guangsuyun/', '第一主推光速云品牌完整档案', '主推品牌转化'],
  ['/', '/pricing/', '实际付款与年付折算精算', '价格工具入口'],
  ['/recommend/', '/brands/guangsuyun/', '第一主推光速云详细参数', '主推引导'],
  ['/brands/', '/compare/', '多品牌同台横向比较', '品牌库→比较器'],
  ['/pricing/', '/tools/', '按预算匹配可用套餐', '价格→选机场助手'],
  ['/reviews/guangsuyun-deep-review/', '/brands/guangsuyun/', '光速云实时档案与套餐表', '深度评测→品牌实体'],
  ['/reviews/speedtest-batch-2026-08-11/', '/risk/', '测速局限与风险提示', '评测→风险声明'],
  ['/clients/', '/guides/subscription-setup/', '选好软件后导入订阅步骤', '客户端→新手指南'],
  ['/network/', '/ai/', '专线与落地IP对AI风控的影响', '网络百科→AI应用'],
  ['/risk/', '/brands/', '筛选有效在售与历史归档品牌', '风险页→品牌库'],
];

for (const b of brands) {
  linkRows.push(['/brands/', `/brands/${b.slug}/`, `${b.name}品牌档案`, '品牌库→品牌详情']);
  linkRows.push([`/brands/${b.slug}/`, '/compare/', `将${b.name}加入横向比较`, '品牌详情→比较器']);
  linkRows.push([`/brands/${b.slug}/`, '/clients/', `${b.name}客户端兼容参考`, '品牌详情→客户端']);
  if (b.status === 'historical') {
    linkRows.push([`/brands/${b.slug}/`, '/risk/', `历史品牌${b.name}风险提示`, '历史品牌→风险页']);
  }
}

for (const c of clients.filter((x) => x.isPriority)) {
  linkRows.push(['/clients/', `/clients/${c.slug}/`, `${c.name}官方下载与平台兼容`, '客户端枢纽→客户端详情']);
  linkRows.push([`/clients/${c.slug}/`, '/troubleshooting/', `${c.name}常见配置故障排查`, '客户端详情→排障']);
}

const linkHeader = 'sourceUrl,targetUrl,anchorContext,relationType';
const linkCsv = [linkHeader, ...linkRows.map((r) => r.map(csvEscape).join(','))].join('\n');
fs.writeFileSync(path.join(RESEARCH_DIR, 'internal-link-map.csv'), '\uFEFF' + linkCsv, 'utf8');

// Also export docs/data/keywords.json summary for app use
fs.writeFileSync(path.join(DATA_DIR, 'keywords.json'), JSON.stringify({
  totalKeywords: keywordRows.length,
  lastChecked: '2026-12-05',
  sampleTopKeywords: keywordRows.slice(0, 30),
}, null, 2), 'utf8');

console.log(`Generated research/keyword-map.csv (${keywordRows.length} rows) and research/internal-link-map.csv (${linkRows.length} rows)`);
