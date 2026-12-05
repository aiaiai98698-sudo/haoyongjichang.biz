import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'docs/data');
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

const brands = loadJson('brands.json');
const clients = loadJson('clients.json');
const packages = loadJson('packages.json');

const brandBySlug = new Map(brands.map((b) => [b.slug, b]));
const pkgsByBrand = new Map();
for (const p of packages) {
  if (!pkgsByBrand.has(p.brandId)) pkgsByBrand.set(p.brandId, []);
  pkgsByBrand.get(p.brandId).push(p);
}

const CLIENT_PAGE_SLUGS = new Set([
  'clash-verge-rev',
  'flclash',
  'hiddify',
  'karing',
  'openclash',
  'shadowrocket',
  'sing-box',
  'stash',
  'v2rayn',
  'v2rayng',
]);

const clientBySlug = new Map(clients.map((c) => [c.slug, c]));

const ROUTE_TITLES = {
  '/recommend/': '机场推荐专题（2026 商业推荐与客观分离）',
  '/brands/': '33家品牌实体数据库枢纽',
  '/pricing/': '套餐价格体系与每GB成本计算器',
  '/clients/': '全平台代理客户端兼容性知识库',
  '/reviews/': '深度评测与实测报告枢纽',
  '/guides/': '使用指南与新手防踩坑专题',
  '/network/': '网络线路与代理协议百科',
  '/ai/': 'AI工具（ChatGPT/Claude/Gemini）与流媒体指南',
  '/risk/': '风险预警与历史归档品牌数据库',
  '/troubleshooting/': '常见连不上与订阅报错排查手册',
  '/tools/': '6大消费决策与数据探索工具中心',
  '/compare/': '多品牌机场横向比较器',
  '/search/': '全站关键词与实体检索',
  '/reviews/guangsuyun-deep-review/': '光速云（第一主推）深度评测报告',
  '/guides/beginner-buying-guide/': '2026新手选购与防踩坑指南',
  '/reviews/speedtest-batch-2026-08-11/': '2026-08-11 16家机场测速批次报告',
  '/guides/subscription-setup/': '全平台订阅导入与客户端配置指南',
  '/compare/gsy-vs-muguang/': '光速云 vs 暮光加速：20-25元专线与一次包对比',
  '/reviews/gsy-99-vs-147/': '光速云99元轻量版 vs 147元永久一次包精算',
  '/reviews/gsy-jisu-vs-liuguang/': '光速云极速版25元月付 vs 流光版34元套餐对比实算',
  '/reviews/gsy-coupon-amm-guide/': '光速云新人优惠码 AMM 适用范围与不打折套餐核对',
  '/compare/gsy-vs-xingdaomeng/': '光速云 vs 星岛梦：2020年老牌25元档位与一次包对照',
  '/guides/gsy-ai-split-rules/': '光速云配置 Clash Verge Rev 与小火箭分流 ChatGPT/Claude',
  '/guides/gsy-client-vs-sub/': '光速云自研客户端与第三方订阅切换边界及设备限制',
  '/reviews/gsy-custom-680/': '光速云680元定制版500GB独享原生IP跨境沟通前置清单',
  '/guides/annual-vs-monthly-trap/': '2026年买机场防踩坑：年付折算与全年总流量包陷阱拆解',
  '/guides/exclusive-vs-thirdparty/': '专属客户端 vs 开放 Clash 第三方订阅：新手怎么选',
  '/guides/isp-route-matching/': '校园网、移动宽带与电信联通选机场线路真实差异分析',
  '/guides/first-week-testing/': '买完机场第一周晚高峰五步测速验证法与7天打分表',
  '/guides/backup-onetime-airport/': '备用一次性不过期机场主备切换与防失联气囊预算指南',
  '/risk/airport-exit-signals/': '机场疑跑路与连不上时的鉴别定责、留证与快速迁移指南',
  '/about/': '关于好用机场｜研究定位、5级证据体系与商业利益披露',
  '/disclaimer/': '隐私保护与免责声明｜全站零追踪政策与风险边界',
  '/sitemap/': '全站 HTML 网站地图（栏目、万字专题、客户端与 33 家品牌总表）',
};

for (const b of brands) {
  ROUTE_TITLES[`/brands/${b.slug}/`] = `${b.name} 品牌档案与套餐数据`;
}
for (const slug of CLIENT_PAGE_SLUGS) {
  const c = clientBySlug.get(slug);
  ROUTE_TITLES[`/clients/${slug}/`] = `${c ? c.name : slug} 客户端深度专题与兼容说明`;
}

function makeItem(url, reason, relationType) {
  return {
    url,
    title: ROUTE_TITLES[url] || url,
    reason,
    relationType,
  };
}

const relations = {};

function addRoute(url, { level, parentPillar = '/', parentTopic = null, children = [], related = [] }) {
  const seen = new Set([url]);
  const dedupRelated = [];
  for (const r of related) {
    if (!r || !r.url || seen.has(r.url) || !ROUTE_TITLES[r.url]) continue;
    seen.add(r.url);
    dedupRelated.push(r);
  }
  relations[url] = {
    url,
    title: ROUTE_TITLES[url] || url,
    level,
    parentPillar,
    parentTopic,
    children,
    related: dedupRelated.slice(0, 6),
  };
}

// 1. Level-1 Pillars & Tool Hubs
addRoute('/recommend/', {
  level: 'pillar',
  parentPillar: '/',
  children: ['/guides/beginner-buying-guide/', '/reviews/guangsuyun-deep-review/', '/compare/gsy-vs-muguang/'],
  related: [
    makeItem('/guides/beginner-buying-guide/', '新手购买前先过一遍 13 条防踩坑清单与首月试错法', '子专题指南'),
    makeItem('/reviews/guangsuyun-deep-review/', '查看商业第一主推光速云的万字级完整核验报告', '主推深度评测'),
    makeItem('/pricing/', '使用实际付款成本计算器避免被年付折算误导', '同级价格专题'),
    makeItem('/compare/gsy-vs-muguang/', '20-25元主推梯队：光速云与暮光加速实测/条款正面对照', '三级对照专篇'),
    makeItem('/reviews/', '进入全站深度评测与 2026-08-11 测速批次中心', '同级评测专题'),
    makeItem('/guides/', '浏览新手指引、订阅导入与风险防雷专题体系', '同级指南专题'),
  ],
});

addRoute('/brands/', {
  level: 'pillar',
  parentPillar: '/',
  children: brands.map((b) => `/brands/${b.slug}/`),
  related: [
    makeItem('/recommend/', '了解 14 个商业推荐位与 33 家客观档案的分离规则', '同级推荐专题'),
    makeItem('/compare/', '启动机场横向比较器进行 2–4 家字段级并排筛选', '决策比较工具'),
    makeItem('/brands/guangsuyun/', '查看 #01 光速云完整档案与 7 档套餐清单', '重点品牌档案'),
    makeItem('/brands/muguangjiasu/', '查看 #02 暮光加速完整档案与 9 档套餐清单', '重点品牌档案'),
    makeItem('/risk/', '核查 4 家历史归档品牌与资料冲突审计记录', '风险与历史档案'),
  ],
});

addRoute('/pricing/', {
  level: 'pillar',
  parentPillar: '/',
  children: ['/reviews/gsy-99-vs-147/'],
  related: [
    makeItem('/reviews/gsy-99-vs-147/', '精算拆解：光速云 99 元轻量版与 147 元一次包三维现金流', '下属三级精算'),
    makeItem('/compare/gsy-vs-muguang/', '对比光速云与暮光加速各档月付、年付与一次性每GB成本', '竞品价格对照'),
    makeItem('/recommend/', '结合预算分层与实测透明度筛选适配机场', '同级推荐专题'),
    makeItem('/tools/', '打开交互式筛选助手与多品牌对比工作台', '消费决策工具'),
    makeItem('/brands/guangsuyun/', '核对光速云全部 7 档官方套餐原始条款', '核心品牌档案'),
  ],
});

addRoute('/clients/', {
  level: 'pillar',
  parentPillar: '/',
  children: [...CLIENT_PAGE_SLUGS].sort().map((s) => `/clients/${s}/`),
  related: [
    makeItem('/guides/subscription-setup/', '全平台订阅导入步骤与第三方订阅切换边界总览', '配套操作指南'),
    makeItem('/clients/clash-verge-rev/', 'Windows / macOS / Linux 桌面端主力 Clash Verge Rev 专题', '核心客户端专题'),
    makeItem('/clients/shadowrocket/', 'iOS 端 Shadowrocket 小火箭订阅与分流设置专题', '核心客户端专题'),
    makeItem('/clients/openclash/', 'OpenWrt 软路由 OpenClash 网关级部署专题', '软路由客户端'),
    makeItem('/troubleshooting/', '遇到订阅拉取失败、端口冲突或证书异常时的排障路径', '故障排查手册'),
  ],
});

addRoute('/reviews/', {
  level: 'pillar',
  parentPillar: '/',
  children: ['/reviews/guangsuyun-deep-review/', '/reviews/speedtest-batch-2026-08-11/', '/reviews/gsy-99-vs-147/'],
  related: [
    makeItem('/reviews/guangsuyun-deep-review/', '第一主推品牌光速云万字级背景、线路与测速档案', 'S级二级评测'),
    makeItem('/reviews/gsy-99-vs-147/', '低频与备用用户精算：99 元轻量版 vs 147 元永久包', '三级长尾专篇'),
    makeItem('/reviews/speedtest-batch-2026-08-11/', '2026-08-11 16家原始测速截图档案与 6 项共同局限说明', '同批次测速报告'),
    makeItem('/compare/gsy-vs-muguang/', '光速云 vs 暮光加速横向对比（20-25元专线与订阅策略）', '三级对照专篇'),
    makeItem('/network/', '深入理解 IEPL、IPLC、VLESS 与 BGP 底层架构差异', '同级网络百科'),
  ],
});

addRoute('/guides/', {
  level: 'pillar',
  parentPillar: '/',
  children: ['/guides/beginner-buying-guide/', '/guides/subscription-setup/'],
  related: [
    makeItem('/guides/beginner-buying-guide/', '万字级新手避坑手册：首月试错、看懂倍率与协议兼容', 'S级二级指南'),
    makeItem('/guides/subscription-setup/', '各系统导入订阅链接、更新节点与分流模式入门流程', '二级实操指南'),
    makeItem('/recommend/', '看完入门规范后直接对比筛选当前在售机场方案', '同级推荐专题'),
    makeItem('/clients/', '检索 23 款代理客户端的系统兼容与内核属性', '同级客户端专题'),
    makeItem('/troubleshooting/', '使用过程中出现断连、AI 地区拦截或 DNS 异常的解法', '同级排障手册'),
  ],
});

addRoute('/network/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/reviews/speedtest-batch-2026-08-11/', '对照真实 16 家测速批次图中的延迟、协议与节点限制', '实测证据档案'),
    makeItem('/ai/', '理解出口 IP 归属、原生度与 ChatGPT/Claude 风控的联系', '同级AI场景专题'),
    makeItem('/clients/', '核对 VLESS Reality、Shadowsocks 与 Hysteria2 在客户端的支持度', '同级客户端专题'),
    makeItem('/troubleshooting/', '晚高峰丢包、RTT 飙升与跨省路由绕行的排查手段', '同级排障手册'),
    makeItem('/brands/guangsuyun/', '查阅光速云 VLESS 与 IEPL 专线档案记录', '重点品牌档案'),
  ],
});

addRoute('/ai/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/brands/guangsuyun/', '核验光速云 ChatGPT / Gemini（Partial）与各区域节点记录', 'AI场景参考品牌'),
    makeItem('/brands/sujie/', '查阅速界品牌资料中的 AI 与多协议支持声明', 'AI场景参考品牌'),
    makeItem('/guides/beginner-buying-guide/', '配置客户端 Rule 分流策略避免香港等受限区误连 AI', '二级购买指南'),
    makeItem('/troubleshooting/', '触发 Access Denied 或 403/429 风控时的节点与指纹排查', '同级排障手册'),
    makeItem('/network/', '查看出口 IP 纯净度与原生/广播属性的技术边界说明', '同级网络百科'),
  ],
});

addRoute('/risk/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/brands/', '浏览全部 33 家实体档案与明确标注 Unknown 的缺失项说明', '同级品牌数据库'),
    makeItem('/guides/beginner-buying-guide/', '掌握小额月付试错与防大额长周期跑路风险规则', '二级避坑指南'),
    makeItem('/pricing/', '辨识年付折算月均与不限时流量包的真实资金风险', '同级价格专题'),
    makeItem('/troubleshooting/', '区分上游跑路停摆、域名变更与本地代理配置失误', '同级排障手册'),
    makeItem('/brands/yuzhouyun/', '示例历史归档：宇宙云停运/非在售历史状态记录', '历史品牌样本'),
  ],
});

addRoute('/troubleshooting/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/guides/subscription-setup/', '复核各端导入订阅链接、开启 TUN 模式与系统代理端口步奏', '二级操作指南'),
    makeItem('/clients/', '排查特定客户端内核（Mihomo / sing-box / Xray）与协议不匹配', '同级客户端专题'),
    makeItem('/network/', '判断 DNS 泄露、Fake-IP 冲突及运营商 QoS 限速特征', '同级网络百科'),
    makeItem('/ai/', '处理 ChatGPT/Claude 提示地区不支持或频繁验证的问题', '同级AI场景专题'),
    makeItem('/risk/', '若节点全灭超过 48 小时，对照跑路前兆与备用应急切换', '同级风控专题'),
  ],
});

addRoute('/tools/', {
  level: 'tool-hub',
  parentPillar: '/',
  related: [
    makeItem('/compare/', '打开多品牌字段级横向比较器与差距高亮台', '核心决策工具'),
    makeItem('/pricing/', '进入套餐成本计算器核算月付、年付与一次包单价', '核心价格专题'),
    makeItem('/recommend/', '查看全站推荐结构与商业位序隔离说明', '一级推荐专题'),
    makeItem('/guides/', '浏览新人购买必读与客户端订阅教程中心', '一级指南专题'),
    makeItem('/reviews/', '阅读光速云万字深度评测与 2026 测速证据档案', '一级评测专题'),
    makeItem('/search/', '通过 Pagefind 站内全文搜索引擎精准查找词条与品牌', '站内检索工具'),
  ],
});

addRoute('/compare/', {
  level: 'tool-hub',
  parentPillar: '/',
  children: ['/compare/gsy-vs-muguang/'],
  related: [
    makeItem('/compare/gsy-vs-muguang/', '深度专篇：光速云 vs 暮光加速 20–25 元档与一次包对比', '下属对比专篇'),
    makeItem('/reviews/gsy-99-vs-147/', '同品牌对照：光速云 99 元轻量版与 147 元一次包精算', '同主题精算篇'),
    makeItem('/brands/', '浏览 33 家完整实体索引（含未知字段透明标记）', '一级品牌数据库'),
    makeItem('/pricing/', '在成本计算器中按月均流量测算各档位真实 ¥/GB', '一级价格专题'),
    makeItem('/tools/', '返回 6 大消费决策与性能探索工具集合中心', '工具总览中心'),
  ],
});

// 2. Level-2 Hubs
addRoute('/reviews/guangsuyun-deep-review/', {
  level: 'secondary',
  parentPillar: '/reviews/',
  parentTopic: '/reviews/',
  children: ['/reviews/gsy-99-vs-147/', '/compare/gsy-vs-muguang/'],
  related: [
    makeItem('/reviews/', '返回深度评测与测速报告一级专题枢纽', '所属一级专题'),
    makeItem('/brands/guangsuyun/', '直达光速云标准数据库实体卡片与实时套餐表', '关联品牌实体'),
    makeItem('/reviews/gsy-99-vs-147/', '延伸精算：99 元年付轻量版 vs 147 元永久一次包怎么选', '集群三级文章'),
    makeItem('/compare/gsy-vs-muguang/', '横向实战：光速云 vs 暮光加速多维度实录对比', '集群三级文章'),
    makeItem('/reviews/speedtest-batch-2026-08-11/', '核对 2026-08-11 16 家测速同批次原始截图与局限', '同级实测报告'),
    makeItem('/pricing/', '带入实际消费流计算各档光速云套餐盈亏点', '价格决策工具'),
  ],
});

addRoute('/guides/beginner-buying-guide/', {
  level: 'secondary',
  parentPillar: '/guides/',
  parentTopic: '/guides/',
  related: [
    makeItem('/guides/', '返回使用指南与知识百科一级专题', '所属一级专题'),
    makeItem('/recommend/', '带着 13 条防踩坑准绳进入机场推荐列表筛选', '关联推荐专题'),
    makeItem('/pricing/', '用成本计算器检验“低价年付”和“月重置规则”陷阱', '关联价格专题'),
    makeItem('/reviews/gsy-99-vs-147/', '低频买年付还是买永久包？以光速云为例做真实算账', '实操算账案例'),
    makeItem('/guides/subscription-setup/', '下单后第二步：在各类主流客户端导入订阅并启用分流', '紧邻实操指南'),
    makeItem('/risk/', '了解大额长周期预付风险与 4 家历史归档品牌警示', '风控必读档案'),
  ],
});

addRoute('/reviews/speedtest-batch-2026-08-11/', {
  level: 'secondary',
  parentPillar: '/reviews/',
  parentTopic: '/reviews/',
  related: [
    makeItem('/reviews/', '返回深度评测与实测证据一级专题', '所属一级专题'),
    makeItem('/reviews/guangsuyun-deep-review/', '结合光速云 08-11、08-19 截图与 10-19 文字测速交叉阅读', '同集群主评测'),
    makeItem('/network/', '读懂 Shadowsocks / VLESS 测试参数、延迟与丢包的含义', '技术原理支撑'),
    makeItem('/tools/', '进入工具中心使用网络性能报告浏览器交互筛选 16 家证据', '性能工具入口'),
    makeItem('/brands/guangsuyun/', '核验光速云 2026-08-11T14:32:56+08:00 测试节点档案', '核心实测品牌'),
    makeItem('/compare/', '把有测速截图品牌与无截图品牌并排放入比较器', '对比工具入口'),
  ],
});

addRoute('/guides/subscription-setup/', {
  level: 'secondary',
  parentPillar: '/guides/',
  parentTopic: '/guides/',
  related: [
    makeItem('/guides/', '返回使用指南一级专题目录', '所属一级专题'),
    makeItem('/clients/', '先确认所用软件所属内核及系统支持列表', '配套客户端库'),
    makeItem('/clients/clash-verge-rev/', '桌面端主力 Clash Verge Rev 导入订阅与 TUN 配置详解', '高频客户端专题'),
    makeItem('/clients/shadowrocket/', 'iOS 端 Shadowrocket 小火箭添加订阅与分流设置', '高频客户端专题'),
    makeItem('/troubleshooting/', '导入报错、节点超时或网页局部打不开的逐项排错', '下一步排障'),
    makeItem('/guides/beginner-buying-guide/', '还没下单？先核验第三方订阅开放策略避免买后无法导入', '前置选购指南'),
  ],
});

// Client hubs
const CLIENT_SIBLINGS = [...CLIENT_PAGE_SLUGS].sort();
for (const slug of CLIENT_SIBLINGS) {
  const siblings = CLIENT_SIBLINGS.filter((s) => s !== slug).slice(0, 2);
  addRoute(`/clients/${slug}/`, {
    level: 'secondary',
    parentPillar: '/clients/',
    parentTopic: '/clients/',
    related: [
      makeItem('/clients/', '返回 23 款代理客户端全平台兼容总表', '所属一级专题'),
      makeItem('/guides/subscription-setup/', '查看各端通用的订阅导入流程与防坑检查表', '实操配置指南'),
      makeItem('/network/', '核对 VLESS / Shadowsocks / Trojan / Hysteria2 协议原理', '底层协议百科'),
      makeItem('/troubleshooting/', '客户端闪退、Tun 权限冲突或规则失效排查指南', '排障延伸路径'),
      ...siblings.map((sib) => makeItem(`/clients/${sib}/`, '对比同类或跨平台替代客户端特性', '同级客户端参照')),
    ],
  });
}

// 3. Level-3 Articles
addRoute('/compare/gsy-vs-muguang/', {
  level: 'third-level',
  parentPillar: '/compare/',
  parentTopic: '/reviews/guangsuyun-deep-review/',
  related: [
    makeItem('/compare/', '返回多品牌横向比较器继续增选对比对象', '所属比较工具'),
    makeItem('/brands/guangsuyun/', '查阅光速云 #01 完整实体档案与 7 档实时套餐', '对比主体 A'),
    makeItem('/brands/muguangjiasu/', '查阅暮光加速 #02 完整实体档案与 9 档实时套餐', '对比主体 B'),
    makeItem('/reviews/gsy-99-vs-147/', '进一步精细拆解光速云 99 元轻量版与 147 元一次包', '姊妹三级专篇'),
    makeItem('/reviews/guangsuyun-deep-review/', '回到光速云万字深度评测查验完整线路与截图证据', '上级深度评测'),
    makeItem('/pricing/', '进入套餐成本计算器自定义月耗测算两家真实单价', '成本计算工具'),
  ],
});

addRoute('/reviews/gsy-99-vs-147/', {
  level: 'third-level',
  parentPillar: '/reviews/',
  parentTopic: '/reviews/guangsuyun-deep-review/',
  related: [
    makeItem('/reviews/', '返回深度评测与实测报告一级专题枢纽', '所属一级专题'),
    makeItem('/reviews/guangsuyun-deep-review/', '阅读光速云主推万字评测（全 7 档方案与线路证据总览）', '所属二级评测'),
    makeItem('/brands/guangsuyun/', '核对光速云官方套餐详情及优惠码 AMM 适用规则', '关联品牌实体'),
    makeItem('/compare/gsy-vs-muguang/', '把光速云 147 元一次包对比暮光加速 219 元一次包', '姊妹三级对照'),
    makeItem('/pricing/', '使用动态计算器校验年付月均与一次性流量盈亏线', '成本精算工具'),
    makeItem('/guides/beginner-buying-guide/', '新手建议先试 25 元极速版 30 天再定档防踩坑流程', '防踩坑指南'),
  ],
});

addRoute('/reviews/gsy-jisu-vs-liuguang/', {
  level: 'third-level',
  parentPillar: '/reviews/',
  parentTopic: '/reviews/guangsuyun-deep-review/',
  related: [
    makeItem('/reviews/', '返回深度评测与实测报告一级专题枢纽', '所属一级专题'),
    makeItem('/reviews/guangsuyun-deep-review/', '查阅光速云完整 7 档方案与历史测速证据总览', '所属二级评测'),
    makeItem('/reviews/gsy-coupon-amm-guide/', '了解极速版与流光版使用新人码 AMM 及周期折扣规则', '关联优惠攻略'),
    makeItem('/reviews/gsy-99-vs-147/', '月耗用不到 65GB？转看 99 元轻量版 vs 147 元一次包精算', '低频精算对比'),
    makeItem('/brands/guangsuyun/', '直达光速云官方档案核对极速版全节点一倍率条款', '关联品牌实体'),
    makeItem('/pricing/', '打开套餐成本计算器核算年付八折后月均效率', '成本精算工具'),
  ],
});

addRoute('/reviews/gsy-coupon-amm-guide/', {
  level: 'third-level',
  parentPillar: '/reviews/',
  parentTopic: '/reviews/guangsuyun-deep-review/',
  related: [
    makeItem('/reviews/', '返回深度评测与实测报告一级专题枢纽', '所属一级专题'),
    makeItem('/brands/guangsuyun/', '查阅光速云官网引导入口与全部 7 档实时价格条款', '关联品牌实体'),
    makeItem('/reviews/gsy-jisu-vs-liuguang/', '首月优先用 AMM 试水极速版（¥25）再评估升级流光版', '配套套餐精算'),
    makeItem('/reviews/gsy-99-vs-147/', '核对轻量版 ¥99 与 147 一次包“明确不打折”后的实际划算线', '特供档位精算'),
    makeItem('/reviews/guangsuyun-deep-review/', '回到光速云主评测查验历史实测图与客户端政策', '所属二级评测'),
    makeItem('/guides/beginner-buying-guide/', '遵循新人首月低额试错原则防盲锁长期周期', '防踩坑指南'),
  ],
});

addRoute('/compare/gsy-vs-xingdaomeng/', {
  level: 'third-level',
  parentPillar: '/compare/',
  parentTopic: '/reviews/guangsuyun-deep-review/',
  related: [
    makeItem('/compare/', '打开多品牌横向比较器同步勾选更多 2020 年代老牌', '所属比较工具'),
    makeItem('/brands/guangsuyun/', '查阅光速云 #01 档案与明确支持的第三方订阅说明', '对比主体 A'),
    makeItem('/brands/xingdaomeng/', '查阅星岛梦 #06 档案（含 9 档套餐及待核实字段标示）', '对比主体 B'),
    makeItem('/compare/gsy-vs-muguang/', '继续对照光速云 vs 暮光加速（20–25 元主力专线对比）', '姊妹竞品对比'),
    makeItem('/reviews/speedtest-batch-2026-08-11/', '交叉查阅 2026-08-11 批次与 10-19 文字测速档案', '历史实测档案'),
    makeItem('/pricing/', '进入计算器对比两家永久不限时 100GB/247GB/1TB 单价', '成本计算工具'),
  ],
});

addRoute('/guides/gsy-ai-split-rules/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/subscription-setup/',
  related: [
    makeItem('/guides/', '返回使用指南与知识百科一级专题目录', '所属一级专题'),
    makeItem('/guides/subscription-setup/', '重温各平台第三方标准订阅安全导入通用流程', '所属二级指南'),
    makeItem('/clients/clash-verge-rev/', '掌握 Clash Verge Rev 全局扩展脚本与 TUN 网卡排错', '桌面核心工具'),
    makeItem('/clients/shadowrocket/', '掌握 iOS Shadowrocket 小火箭规则置顶绑定节点配置', '移动核心工具'),
    makeItem('/guides/gsy-client-vs-sub/', '区分光速云自研客户端与第三方开放订阅的规则权限边界', '配套客户端指南'),
    makeItem('/ai/', '进入全站 AI（ChatGPT/Claude/Gemini）与风控隔离专页', '一级AI专题'),
  ],
});

addRoute('/guides/gsy-client-vs-sub/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/subscription-setup/',
  related: [
    makeItem('/guides/', '返回使用指南与知识百科一级专题目录', '所属一级专题'),
    makeItem('/guides/subscription-setup/', '对照全端导入订阅与关闭冲突代理的操作标准步骤', '所属二级指南'),
    makeItem('/clients/', '检索全部 23 款代理客户端系统兼容性与内核档案', '一级客户端库'),
    makeItem('/guides/gsy-ai-split-rules/', '导入第三方订阅后继续完成 AI 固定节点精细分流脚本', '延伸实战配置'),
    makeItem('/brands/guangsuyun/', '核查光速云 7 档套餐中明确写明不限设备与未统一注明清单', '关联品牌实体'),
    makeItem('/reviews/gsy-jisu-vs-liuguang/', '比较明文不限设备的极速版与流光版条款差异', '关联套餐对比'),
  ],
});

addRoute('/reviews/gsy-custom-680/', {
  level: 'third-level',
  parentPillar: '/reviews/',
  parentTopic: '/reviews/guangsuyun-deep-review/',
  related: [
    makeItem('/reviews/', '返回深度评测与实测报告一级专题枢纽', '所属一级专题'),
    makeItem('/reviews/guangsuyun-deep-review/', '回到光速云主评测对照常规 25–138 元共享池档位', '所属二级评测'),
    makeItem('/brands/guangsuyun/', '查阅光速云官网入口与定制套餐档案原始描述', '关联品牌实体'),
    makeItem('/guides/gsy-client-vs-sub/', '核对定制版不限客户端多端并发接入及软路由导入支持', '配套客户端边界'),
    makeItem('/compare/', '横向对照星岛梦 680 元与飞猫云 550 元定制档档案公开度', '多品牌比较器'),
    makeItem('/risk/', '遵守高客单价商务采购先月付验证、防长周期资金风险准则', '风控防雷档案'),
  ],
});

addRoute('/guides/annual-vs-monthly-trap/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/beginner-buying-guide/',
  related: [
    makeItem('/guides/', '返回使用指南一级专题总览', '所属一级专题'),
    makeItem('/guides/beginner-buying-guide/', '重温 13 条新手买前防踩坑核对清单', '所属二级指南'),
    makeItem('/pricing/', '进入套餐成本计算器验证各档实际付款与折算差距', '配套计算工具'),
    makeItem('/reviews/gsy-99-vs-147/', '实战对比：99 元年付轻量版 vs 147 元不限时一次包', '案例精算专篇'),
    makeItem('/guides/first-week-testing/', '首月买低额月付后如何在第一周晚高峰实地压测验真', '紧邻实测步骤'),
    makeItem('/risk/', '了解高风险超长低价年付大单与历史停运品牌警钟', '风控防雷档案'),
  ],
});

addRoute('/guides/exclusive-vs-thirdparty/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/beginner-buying-guide/',
  related: [
    makeItem('/guides/', '返回使用指南一级专题总览', '所属一级专题'),
    makeItem('/guides/beginner-buying-guide/', '回到新手购前全流程指南确认其它防坑点', '所属二级指南'),
    makeItem('/clients/', '检索全部 23 款代理客户端软件所属内核及下载渠道', '配套客户端库'),
    makeItem('/guides/gsy-client-vs-sub/', '以光速云为例看懂自研端与第三方开放订阅自由切换细节', '实战典型案例'),
    makeItem('/guides/subscription-setup/', '选定开放订阅机场后如何三步把链接导入 Clash 与小火箭', '后续配置流程'),
    makeItem('/brands/', '在 33 家数据库核对各品牌支持的客户端开放政策属性', '品牌总库筛查'),
  ],
});

addRoute('/guides/isp-route-matching/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/beginner-buying-guide/',
  related: [
    makeItem('/guides/', '返回使用指南一级专题总览', '所属一级专题'),
    makeItem('/network/', '深入拆解 IEPL、IPLC、BGP 与 VLESS 底层传输概念', '底层技术百科'),
    makeItem('/guides/first-week-testing/', '用连续三晚高峰压测检验本地宽带到机房实际契合度', '紧邻实测指南'),
    makeItem('/reviews/speedtest-batch-2026-08-11/', '查阅 16 家测速档案里的跨时段局限性核对样本', '实测历史档案'),
    makeItem('/guides/backup-onetime-airport/', '移动网与校园网波动高发人群如何配齐防失联一次包气囊', '容灾备份策略'),
    makeItem('/troubleshooting/', '针对 DNS 污染、端口限速与切 Wi-Fi 掉线的即时排查方案', '故障排查手册'),
  ],
});

addRoute('/guides/first-week-testing/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/beginner-buying-guide/',
  related: [
    makeItem('/guides/', '返回使用指南一级专题总览', '所属一级专题'),
    makeItem('/guides/beginner-buying-guide/', '回到新手全维度买前避坑与试错原则指导页', '所属二级指南'),
    makeItem('/guides/isp-route-matching/', '对照你所处的电信、联通、移动或校园网特征调优测试节点', '相关线路指南'),
    makeItem('/guides/gsy-ai-split-rules/', '实测第五关发现 AI 弹窗时如何配置固定美日分流脚本', 'AI分流配套'),
    makeItem('/reviews/guangsuyun-deep-review/', '比照光速云深度评测记录的多时点测速留痕方式', '评测方法对照'),
    makeItem('/guides/backup-onetime-airport/', '第一周体验达标后，顺手补齐防单点断网一次包安全垫', '容灾完善步骤'),
  ],
});

addRoute('/guides/backup-onetime-airport/', {
  level: 'third-level',
  parentPillar: '/guides/',
  parentTopic: '/guides/beginner-buying-guide/',
  related: [
    makeItem('/guides/', '返回使用指南一级专题总览', '所属一级专题'),
    makeItem('/reviews/gsy-99-vs-147/', '重点拆解光速云 147 元永久一次包性价比与使用寿命', '标杆一次包精算'),
    makeItem('/brands/guangsuyun/', '查阅光速云致敬斯诺克 147 原始档案（247GB/不限设备）', '核心推荐实体'),
    makeItem('/clients/karing/', '使用支持多源聚合分流的 Karing 零代码管理双机场订阅', '最佳实践工具'),
    makeItem('/risk/airport-exit-signals/', '一旦主机场突遇疑似跑路失联，如何 30 秒切去备用气囊', '风险应急联动'),
    makeItem('/compare/', '在横向比较器内对比全部在售永久不限时方案与客户端政策', '比较器筛选'),
  ],
});

addRoute('/risk/airport-exit-signals/', {
  level: 'third-level',
  parentPillar: '/risk/',
  parentTopic: '/risk/',
  related: [
    makeItem('/risk/', '返回风险预警总览与 4 家历史归档品牌明细检索台', '所属一级专题'),
    makeItem('/troubleshooting/', '先排除本机时钟、流量耗尽与局部域名污染造成的假跑路', '前哨排除排障'),
    makeItem('/guides/backup-onetime-airport/', '提前用百元档不限时一次包建好主线失联应急安全气囊', '配套防失联架构'),
    makeItem('/guides/annual-vs-monthly-trap/', '回顾为什么新站前 90 天严禁买超长期大包防资金沉没', '防坑原则复盘'),
    makeItem('/brands/', '去 33 家在售数据库重新挑选信息透明的开放替代品牌', '替代品牌库'),
    makeItem('/guides/isp-route-matching/', '鉴别是否是局部移动/校园网临时阻断导致老域名失联', '域名屏蔽排查'),
  ],
});

addRoute('/about/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/disclaimer/', '查阅本站全站零追踪代码声明与第三方服务免责条款', '配套信任文件'),
    makeItem('/recommend/', '了解商业位序（1–14）与客观数据分离在推荐页的应用', '推荐专题原则'),
    makeItem('/brands/', '进入 33 家机场实体数据库检验字段完整度与缺失标记', '数据底座实证'),
    makeItem('/reviews/speedtest-batch-2026-08-11/', '查看 Measured 原始测速切片分级与 6 项局限实录', '测速证据规范'),
    makeItem('/risk/', '查看 4 家 Historical 历史归档品牌与风险隔离示例', '风险档案核验'),
  ],
});

addRoute('/disclaimer/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/about/', '了解好用机场研究组方法论、5 级证据标准与利益披露', '配套信任文件'),
    makeItem('/risk/', '系统排查机场停摆跑路风险与历史停运品牌对照', '风控防雷档案'),
    makeItem('/guides/beginner-buying-guide/', '贯彻首月小额月付验证与不盲锁长周期消费准则', '防踩坑指南'),
    makeItem('/guides/backup-onetime-airport/', '用不过期异构一次包建立防失联容灾备份气囊', '高可用方案'),
    makeItem('/tools/', '在本地浏览器零追踪运行成本计算器与横向比较器', '本地决策工具'),
  ],
});

addRoute('/sitemap/', {
  level: 'pillar',
  parentPillar: '/',
  related: [
    makeItem('/recommend/', '进入机场推荐核心支柱专题与 14 家商业展示位说明', '一级核心专题'),
    makeItem('/brands/', '浏览并筛选全部 33 家机场品牌实体数据库', '品牌实体库'),
    makeItem('/clients/', '检索全平台 23 款代理客户端系统兼容性列表', '客户端知识库'),
    makeItem('/tools/', '进入 6 大消费决策与性能证据交互工具中心', '工具总览入口'),
    makeItem('/about/', '查阅好用机场研究组定位、证据分级与商业披露政策', '编辑立场声明'),
  ],
});

// 4. All 33 Brand Entities
for (let i = 0; i < brands.length; i++) {
  const b = brands[i];
  const url = `/brands/${b.slug}/`;
  const list = [];

  list.push(makeItem('/brands/', '返回 33 家完整品牌数据库筛选视图', '所属品牌总库'));

  if (b.slug === 'guangsuyun') {
    list.push(
      makeItem('/reviews/guangsuyun-deep-review/', '阅读万字级光速云全维度深度评测与测速原图集', '专属万字评测'),
      makeItem('/reviews/gsy-99-vs-147/', '精算 99 元轻量版 vs 147 元致敬斯诺克147 一次包', '套餐精算专篇'),
      makeItem('/compare/gsy-vs-muguang/', '正面对比商业 #01 光速云与 #02 暮光加速差异', '竞品横向对比'),
      makeItem('/recommend/', '了解第一主推定位与客观数据分离披露标准', '商业推荐枢纽'),
      makeItem('/clients/', '核对自研客户端与 Clash / Shadowrocket 订阅配置', '配套客户端库'),
    );
  } else if (b.slug === 'muguangjiasu') {
    list.push(
      makeItem('/compare/gsy-vs-muguang/', '阅读暮光加速 vs 光速云万字横向对比专篇', '专属横向对比'),
      makeItem('/brands/guangsuyun/', '对照商业位 #01 光速云参数、价格与证据透明度', '主推标杆对照'),
      makeItem('/compare/', '打开横向比较器自行勾选多品牌同表对照', '横向比较工具'),
      makeItem('/pricing/', '利用计算器对比 20 元基础版与多档不限时包每GB单价', '价格精算工具'),
      makeItem('/recommend/', '查看全站 14 个商业位展示顺序说明', '商业推荐枢纽'),
    );
  } else if (b.status === 'Historical') {
    list.push(
      makeItem('/risk/', '查看全部历史归档品牌列表、停运风控提示与防失联方案', '风险与历史专题'),
      makeItem('/recommend/', '查询当前仍有在售资料与维护记录的主流替代梯队', '在售品牌参考'),
      makeItem('/brands/guangsuyun/', '对照当前主推光速云的长期运营周期与公开档案', '标杆实体参照'),
      makeItem('/guides/beginner-buying-guide/', '重温小额月付试错原则与备用一次包防失联策略', '防踩坑指南'),
    );
  } else {
    const peerBrand = brands[(i + 1) % brands.length];
    list.push(
      makeItem('/compare/', '将该品牌与其余候选品牌一起放入对比器逐字段核验', '横向对比工具'),
      makeItem('/pricing/', '进入成本计算器对比实付周期与单位流量开销', '价格精算工具'),
      makeItem('/brands/guangsuyun/', '与第一主推光速云做套餐及证据透明度横向参照', '核心基准参照'),
    );
    if (peerBrand && peerBrand.slug !== b.slug) {
      list.push(makeItem(`/brands/${peerBrand.slug}/`, `对照邻近顺位品牌 ${peerBrand.name} 的公开档案`, '同库相邻品牌'));
    }
    if ((pkgsByBrand.get(b.id) || []).length === 0) {
      list.push(makeItem('/risk/', '核实缺表/未完全公开价格品牌的购前核验风控建议', '风控核验指南'));
    } else {
      list.push(makeItem('/reviews/speedtest-batch-2026-08-11/', '检索 2026-08-11 16 家测速批次图库与局限说明', '历史测速档案'));
    }
  }

  addRoute(url, {
    level: 'brand-entity',
    parentPillar: '/brands/',
    parentTopic: '/brands/',
    related: list,
  });
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(REPORTS_DIR, { recursive: true });

const serialized = JSON.stringify(relations, null, 2);
fs.writeFileSync(path.join(DATA_DIR, 'site_relations.json'), serialized, 'utf8');
fs.writeFileSync(
  path.join(REPORTS_DIR, 'topic-entity-relations.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totalRoutesMapped: Object.keys(relations).length,
      relations,
    },
    null,
    2,
  ),
  'utf8',
);

console.log(`Built site_relations.json and topic-entity-relations.json for ${Object.keys(relations).length} routes.`);
