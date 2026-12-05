import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'docs/data');
const BRANDS_OUT = path.resolve(process.cwd(), 'docs/brands');
const CLIENTS_OUT = path.resolve(process.cwd(), 'docs/clients');

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

const brands = readJson('brands.json');
const packages = readJson('packages.json');
const clients = readJson('clients.json');
const perfTests = readJson('performance_tests.json');
const streamTests = readJson('streaming_tests.json');
const riskRecords = readJson('risk_records.json');
const priceHistory = readJson('price_history.json');

function yamlStr(s) {
  return JSON.stringify(String(s ?? ''));
}

function mdEscape(s) {
  return String(s ?? '').replace(/\|/g, '\\|');
}

for (const b of brands) {
  const dir = path.join(BRANDS_OUT, b.slug);
  fs.mkdirSync(dir, { recursive: true });

  const bPkgs = packages.filter((p) => p.brandSlug === b.slug && (b.status === 'historical' || p.status !== 'Historical'));
  const histPkgs = packages.filter((p) => p.brandSlug === b.slug && b.status === 'Historical');
  const perf = perfTests.find((p) => p.brandSlug === b.slug);
  const st = streamTests.find((s) => s.brandSlug === b.slug);
  const risk = riskRecords.find((r) => r.brandSlug === b.slug);
  const histRecs = priceHistory.filter((h) => h.brandSlug === b.slug);

  const isHist = b.status === 'historical';
  const roleTag = b.commercialOrder === 1
    ? '本站第一主推'
    : (b.commercialOrder ? `重点商业推荐（商业位 #${b.commercialOrder}）` : (isHist ? '历史归档档案（非在售）' : `完整数据库收录（档案 #${b.archiveOrder}）`));

  const title = isHist
    ? `${b.name} 历史档案与数据核查（2026-08-09 记录）`
    : `${b.name} 评测、套餐价格与客户端兼容档案（2026）`;

  const description = isHist
    ? `${b.name} 属于 2026-08-09 历史品牌档案，整理历史套餐、线路资料与停用/核查风险提示，不作为当前在售推荐。`
    : `${b.name}（${roleTag}）：记录实际付款套餐价格、${b.routeType}、${b.protocols.join('/')} 协议、${b.clientMode.label} 与可追溯测速/解锁证据状态。`;

  const faq = [];
  faq.push({
    q: `${b.name} 的实际入门付款与计费方式是什么？`,
    a: b.hasPackageTable
      ? `根据档案记录，${b.name} 的入门记录为 ${b.entryPriceSummary}（共收录 ${b.packageCount} 档套餐）。实际售价以注册入口页面为准，年付折算月均不代表按月付款价格。`
      : `当前原始档案未提供 ${b.name} 的完整多档套餐表，仅记录入门规格：${b.entryPriceSummary}，本站不据此自动推算实际付款金额。`,
  });
  faq.push({
    q: `${b.name} 支持 Clash 或 Shadowrocket 第三方订阅吗？`,
    a: `${b.name} 当前记录的客户端政策为：${b.clientMode.label}。${b.clientMode.note}`,
  });
  if (isHist) {
    faq.push({
      q: `为什么 ${b.name} 被划入历史归档且不纳入当前推荐榜？`,
      a: `${b.name} 的现存资料源自 2026-08-09 历史记录或缺少关键在售核验字段，原文标记为 historical 历史档案，因此不得将历史起价或停用记录继续用于当前在售排行。`,
    });
  } else {
    faq.push({
      q: `${b.name} 的测速记录与 AI/流媒体状态属于本站独立实测吗？`,
      a: `${perf?.measuredBatch ? `本站保留 ${perf.measuredBatch.measurementDate} 单日截图档案（${perf.measuredBatch.reviewStatus}）${perf?.userProvidedTextRecord ? '及 2026-10-19 用户提供文字表' : ''}，但受单日单环境限制不构成长期绝对排名；` : '目前库内暂缺该品牌的同批次原始测速图，'}${b.name} 的 AI 与流媒体状态均严格按 Vendor Data / Partial / Not Tested 原始口径标示，不将官方资料等同于本站实测。`,
    });
  }
  faq.push({
    q: `${b.name} 购买前如何避免因为线路或客户端不兼容造成沉没成本？`,
    a: `建议严格按照「先注册查看后台实时面板说明 → 核实 ${b.clientMode.label} 与所需设备是否一致 → 首次仅选最低单月门槛在每晚 20:00–23:00 本地宽带实测 7 天」三步操作，未跑通晚高峰前不直接预付全年或多年周期款项。`,
  });

  // Build static markdown package table & streaming lists BEFORE narratives
  let staticPkgSection = '';
  if (bPkgs.length > 0) {
    const pkgRows = bPkgs.map((p) => {
      const refCol = p.isOneTime ? '一次性（不折算月付）' : (p.isMonthlyEquivalent ? `年/多月折算约 ¥${p.monthlyEquivalentCny}/月` : '月付基准');
      return `| ${mdEscape(p.name)} | ${mdEscape(p.billingCycle)} | ¥${p.actualPriceCny ?? '待核实'} | ${mdEscape(refCol)} | ${mdEscape(p.trafficText)} | ${mdEscape(p.resetRule)} | ${mdEscape(p.status)} |`;
    }).join('\n');

    staticPkgSection = `
| 套餐名称 | 付款周期 | 实际付款 | 折算参考 | 流量额度 | 重置规则 | 数据状态 |
|---|---|---:|---|---|---|---|
${pkgRows}
`;
  } else {
    staticPkgSection = `
> **套餐表缺失状态**：原始档案未提供 ${b.name} 的完整多档套餐表（仅记录基础规格：\`${b.entryPriceSummary}\`）。遵守 [关于与评测方法](/about/) 规范，本站不根据折算月均自动推算实际付款金额。
`;
  }

  let histPkgSection = '';
  if (!isHist && histPkgs.length > 0) {
    const hRows = histPkgs.slice(0, 12).map((p) => `| ${mdEscape(p.name)} | ${mdEscape(p.billingCycle)} | ¥${p.actualPriceCny ?? '—'} | ${mdEscape(p.trafficText)} | ${p.recordedAt} |`).join('\n');
    histPkgSection = `
### 历史周期套餐记录（2026-08-09，不视为当前在售）

| 套餐名称 | 周期 | 历史价格 | 流量 | 记录时间 |
|---|---|---:|---|---|
${hRows}
`;
  }

  const supportedList = (st?.services || []).filter((s) => s.status === 'Vendor Data' || s.status === 'Measured Supported').map((s) => s.service);
  const partialList = (st?.services || []).filter((s) => s.status === 'Partial').map((s) => s.service);
  const notTestedList = (st?.services || []).filter((s) => s.status === 'Not Tested' || s.status === 'Historical').map((s) => s.service);

  const peers = brands
    .filter((x) => x.slug !== b.slug && x.status === 'active')
    .slice(0, 4)
    .map((x) => `- [${x.name}（${x.entryPriceSummary}）](/brands/${x.slug}/)`)
    .join('\n');

  // Compute data-grounded package breakdown & per-GB efficiency prose
  const monthlyPkgs = bPkgs.filter((p) => p.billingCycle === '月付');
  const annualPkgs = bPkgs.filter((p) => p.billingCycle.includes('年') || p.isMonthlyEquivalent);
  const oneTimePkgs = bPkgs.filter((p) => p.isOneTime);
  const pricedValidPkgs = bPkgs.filter((p) => typeof p.actualPriceCny === 'number' && typeof p.trafficGb === 'number' && p.trafficGb > 0);
  const perGbSamples = pricedValidPkgs.slice(0, 4).map((p) => {
    const unit = (p.actualPriceCny / p.trafficGb).toFixed(3);
    return `${p.name}（实付 ¥${p.actualPriceCny}/${p.billingCycle}，${p.trafficText}，按单周期满额折算约 ¥${unit}/GB）`;
  });

  // Archetype-driven section titles to eliminate identical H2 template fingerprint across 33 brand pages
  const archetype = isHist
    ? 'historical'
    : (!b.hasPackageTable ? 'missing-table' : (b.clientMode.mode === 'exclusive-only' ? 'exclusive' : 'full-standard'));

  const h2Titles = {
    historical: {
      s1: `一、${b.name} 历史档案背景与停推边界`,
      s2: `二、历史归档套餐记录与旧价警示`,
      s3: `三、历史线路资料及早期测试存证核查`,
      s4: `四、历史 AI/流媒体标注与失效风险复核`,
      s5: `五、为什么不推荐历史归档品牌及替代迁移方案`,
      s6: `六、${b.name} 历史归档常见问题（FAQ）`,
      s7: `七、在售开放替代品牌与工具延伸`,
    },
    'missing-table': {
      s1: `一、${b.name} 基础实体档案与缺表核验定位`,
      s2: `二、缺表套餐核验边界与购前必问清单`,
      s3: `三、${b.name} 线路架构声明与测速证据梳理`,
      s4: `四、AI/流媒体未测边界与客户端兼容核实`,
      s5: `五、缺表品牌首月低额试错风控与适用人群`,
      s6: `六、${b.name} 购前核实常见问答（FAQ）`,
      s7: `七、横向同台核对与透明套餐品牌对照`,
    },
    exclusive: {
      s1: `一、${b.name} 专属客户端模式与基础档案`,
      s2: `二、${b.name} 多档实际付款与流量重置规则`,
      s3: `三、${b.name} 线路资源与测速截图核对`,
      s4: `四、专属端生态下的 AI 与流媒体状态明细`,
      s5: `五、封闭客户端生态适配人群与不可导订阅警示`,
      s6: `六、${b.name} 专属客户端常见问题（FAQ）`,
      s7: `七、开放第三方订阅对比参照与风控延伸`,
    },
    'full-standard': {
      s1: `一、${b.name} 品牌背景、商业序号与运营透明度`,
      s2: `二、${b.name} ${bPkgs.length} 档套餐实际付款与每 GB 效率剖析`,
      s3: `三、${b.name} 线路结构与多时间轴性能证据`,
      s4: `四、${b.name} AI 工具（ChatGPT/Claude/Gemini）与流媒体状态`,
      s5: `五、适用使用场景、多端兼容性与风险约束`,
      s6: `六、${b.name} 高频决策问答（FAQ）`,
      s7: `七、同档位竞品对照与核心工具入口`,
    },
  }[archetype];

  const profileNarrative = isHist
    ? `${b.name} 在好用机场（GOOD AIRPORT）完整数据库中的实体编号为 \`${b.id}\`（档案流水号 #${b.archiveOrder}，原始文档编号 #${b.originalArchiveNo}）。按照 \`2026-12-02\` 审定规则，该品牌当前明确归类为 **\`historical\` 历史归档状态**，不进入首页 14 个商业展示位置，亦不得将历史保留的起价（\`${b.entryPriceSummary}\`）或早期促销描述直接视作现行有效售价。若用户在搜索引擎历史旧帖或陈旧推荐清单中检索到「${b.name}」，务必先到 [风险预警与历史档案库](/risk/) 与 [疑跑路/失联应急迁移指南](/risk/airport-exit-signals/) 核查存续状态，切勿盲目向失效域名或高仿镜像站付款。`
    : `${b.name} 在好用机场（GOOD AIRPORT）33 家统一实体数据库中的编号为 \`${b.id}\`，档案流水序号为 **#${b.archiveOrder}**（原始资料序号 #${b.originalArchiveNo}）${b.commercialOrder ? `，当前位于商业展示清单第 **#${b.commercialOrder}** 位（注：商业位序号仅反映商业合作排期，绝不等于客观测速、稳定性或安全性排名）` : '，当前未列入首页 14 个商业展示位而保留完整中立数据库记录'}。档案记录运营起步时间为「${b.operatingSince}」，核心定位记录为 ${b.routeType}，当前入门价格摘要为「${b.entryPriceSummary}」，客户端兼容策略明确标注为「${b.clientMode.label}」。`;

  const pkgAnalysisNarrative = b.hasPackageTable
    ? `${b.name} 目前在库内共收录 **${bPkgs.length} 档**有效记录套餐（含月付周期 ${monthlyPkgs.length} 档、年付/多周期折算参考 ${annualPkgs.length} 档，以及一次性不过期/不限时套餐 ${oneTimePkgs.length} 档）。遵循「实际付款金额优先于折算月均、一次性流量不得混入按月重置对比」的数据纪律，消费者在对比 ${b.name} 时必须区分账单周期内的重置清零规则与一次性流量总量规则。${perGbSamples.length > 0 ? `按当前记录计算，部分代表性档位的单周期满额理论效率为：${perGbSamples.join('；')}。需强调上述单位成本仅代表当期额度 100% 用尽时的效率参照，实际是否划算完全取决于用户自身月耗流量是否匹配对应上限。` : ''}购前务必登录官方控制面板二次确认各档实时设备并发限制、流量扣费倍率与优惠码${b.couponCode ? ` \`${b.couponCode}\`` : ''}的适用周期边界。`
    : `${b.name} 属于数据库明确标记为 **「缺少完整多档套餐表（\`hasPackageTable: false\`）」** 的实体档案——目前公开收集到的原始文档仅保留入门规格描述「\`${b.entryPriceSummary}\`」，尚未提供月付、季付、年付以及一次性流量包等全阶梯价格表、精确重置日条款、各档设备并发上限或全节点扣费倍率细则。依据本站 [《关于与评测方法》](/about/) 数据纪律，凡遇此类缺表品牌，**绝不根据“折合每月约 X 元”反推虚构实际总付款额**，亦不默认推断高档位倍率是一倍还是多倍。建议有意向考察 ${b.name} 的读者在官方控制台免费注册查看实时商店页面、逐条核实具体周期总价与倍率后，先以最低单月试错口径体验晚高峰稳定度，再作长期预算安排。\n\n具体购前核对建议如下：第一，确认页面展示的“约合每月 X 元”是否强制按整年一次性付款才能激活；第二，核对所选套餐每月配额究竟按账单月重置清零，还是属于全年共享总流量池；第三，结合 [年付折算与全年总流量陷阱拆解](/guides/annual-vs-monthly-trap/) 与 [第一周晚高峰测试五步法](/guides/first-week-testing/)，先做小额单月实测再判断是否留用。`;

  const clientWorkflowNarrative = b.clientMode.supportsThirdPartySub === true
    ? `由于 ${b.name} 资料明确记载支持标准第三方订阅导入，桌面端用户优先推荐使用开源且内置覆写脚本能力的 **Clash Verge Rev** 或跨平台统一的 **FlClash / Karing**，移动端 iOS 推荐 **Shadowrocket / Stash / Karing**，Android 推荐 **v2rayNG / FlClash**。导入订阅后务必锁定 \`Rule（规则分流）\` 模式，将国内日常软件与高校企业内网设为直连，避免非必要大文件白白消耗套餐流量配额（实操步奏可参照 [订阅导入指南](/guides/subscription-setup/)）。`
    : (b.clientMode.mode === 'exclusive-only'
      ? `针对 ${b.name} 当前记录的「${b.clientMode.label}」策略，使用者无需寻找 Clash 或 Shadowrocket 导出链接，直接从官方控制面板获取适配您系统架构的专属应用登录即可。但务必提前评估两项长期边界：第一，确认 iOS 端专属应用当期下载安装方式（海外区商店、TestFlight 或企业描述文件）稳定可用；第二，明确此类架构通常无法直接导入 OpenWrt 家庭软路由，亦难自定义极细颗粒度的单域名分流策略（详情参看 [专属端 vs 开放订阅指南](/guides/exclusive-vs-thirdparty/)）。`
      : `由于 ${b.name} 目前在静态档案中关于第三方标准订阅导出的详细支持度尚待确认（当前记录为「${b.clientMode.label}」），建议在付款前先注册账号进入个人后台「我的订阅 / 客户端下载」模块，亲眼核实是否直接提供了 Clash YAML 与 Shadowrocket 订阅复制入口，避免已购开源工具却遇到无法导入的尴尬。`);

  const perfNarrative = perf?.measuredBatch
    ? `${b.name} 在本站归档证据库中留存有 \`2026-08-11\` 统一批测档案（采集时间 \`${perf.measuredBatch.testedAt}\`，工具展示 \`${perf.measuredBatch.toolFamily}\` / 协议显示 \`${perf.measuredBatch.protocolDisplayed}\`，当前状态保持 \`${perf.measuredBatch.dataStatus}\` + \`${perf.measuredBatch.reviewStatus}\`）。${perf.userProvidedTextRecord ? `此外，2026-12-02 主清单还附带了一组 \`2026-10-19\` 用户提供的非晚高峰分区域文字表（${perf.userProvidedTextRecord.rows.map((r) => `${r.region} ${r.latencyRaw}/${r.downloadRaw}`).join('、')}），严格标示为 \`User Provided\` 供参考。` : ''}阅读这类绩效数据时请牢记：单日瞬时测速截图与非晚高峰文字摘要均受测试地域宽带（电信/联通/移动/校园网）与采集时刻空闲度制约，绝不能代替您个人在每晚 20:00–23:00 高峰期的三晚真机体验（详见 [第一周晚高峰五步实测教程](/guides/first-week-testing/)）。`
    : `${b.name} 目前在库内**尚未收录 \`2026-08-11\` 同批次自动化测速截图文件**，亦未采集到可交叉校验的 \`2026-10-19\` 多区域文字测速记录（数据库状态保持 \`Not Tested / 缺测速证据\`）。在证据稀疏状态下，任何宣传文中的“百兆跑满”“极低延迟”均应视作未经第三方仪器检验的商业自述（\`Vendor Data\`）；在缺乏历史实测切片兜底的情况下，更应遵循「绝不跳过单月试水直接买年付」的风控红线，并用真实网络环境检验延迟抖动、4K 起播与丢包表现。`;

  const streamNarrative = `${b.name} 在 AI 工具（ChatGPT、Claude、Gemini）与国际流媒体（Netflix、Disney+、YouTube、HBO Max、TikTok、Spotify）维度的数据分布如下：**档案文字记载支持（\`Vendor Data\`，非本站逐项自动化实测）共 ${supportedList.length} 项**（${supportedList.length ? supportedList.join('、') : '无'}）；**明确标注视具体出口节点与地区而定（\`Partial\`）共 ${partialList.length} 项**（${partialList.length ? partialList.join('、') : '无'}）；**尚未开展逐项实测或属历史状态（\`Not Tested / Historical\`）共 ${notTestedList.length} 项**（${notTestedList.length ? notTestedList.join('、') : '无'}）。需重点提示：当前全行业多用户共享商用节点池中，香港出口极易遭遇 OpenAI / Anthropic 区域拒签或高频率风控验证码；若您需要长期稳定运行 AI 工具，请务必使用支持第三方自定义规则的客户端锁定美、日、新合规单节点（参考 [AI 分流规则教程](/guides/gsy-ai-split-rules/)）。`;

  const md = `---
title: ${yamlStr(title)}
description: ${yamlStr(description)}
schemaType: Article
publishedAt: "2026-12-02"
updatedAt: ${yamlStr(b.updatedAt)}
faq:
${faq.map((item) => `  - q: ${yamlStr(item.q)}\n    a: ${yamlStr(item.a)}`).join('\n')}
---

# ${b.name}｜${roleTag}

> **核心结论（Answer-First）**：${b.intro || `${b.name} 档案已纳入好用机场 33 家统一数据库。入门记录为 ${b.entryPriceSummary}，客户端策略为「${b.clientMode.label}」。`}

${isHist ? `::: warning 历史归档品牌提示（status: historical）
${b.name} 属于 **2026-08-09 历史品牌档案**，其历史注册入口、价格与服务状态**不得默认作为当前在售方案**。如正在挑选可用服务，请参考 [机场推荐专题](/recommend/) 或 [风险预警与历史档案](/risk/)。
:::` : ''}

<InfrastructureServiceSnapshot slug="${b.slug}" />

<AffiliateCta slug="${b.slug}" />

## ${h2Titles.s1}

${profileNarrative}

| 档案字段 | 当前核实内容 | 数据来源/状态 |
|---|---|---|
| 实体编号 / 档案序号 | \`${b.id}\` / 档案 #${b.archiveOrder}（原序号 #${b.originalArchiveNo}） | 统一数据库 |
| 商业展示位置 | ${b.commercialOrder ? `商业位 #${b.commercialOrder}（商业顺序不代表客观排名）` : '未列入首页14个商业展示位'} | \`commercialOrder\` |
| 运营时间记录 | ${b.operatingSince} | 档案资料记载 |
| 优惠码记录 | ${b.couponCode ? `\`${b.couponCode}\`（${b.couponNote}）` : '未提供'} | 商业资料 |
| 线路资料声明 | ${b.routeType} | Vendor Data |
| 支持协议记录 | ${b.protocols.join('、')} | Vendor Data |
| 客户端与订阅政策 | ${b.clientMode.label} | ${b.clientMode.note} |
| 资料最近更新 | ${b.updatedAt} | ${b.source} |

${b.features.length > 0 ? `### ${b.name} 档案特征摘要\n${b.features.map((f) => `- ${f}`).join('\n')}` : ''}

${b.slug === 'guangsuyun' ? `
::: tip 深度专题延伸
想了解光速云 **7 档套餐精算对比、IEPL 三网精品线路细节（Gomami / DMIT / NEBURST）与 2026-08-19 实测截图集**，请阅读 [光速云深度评测报告（万字级）](/reviews/guangsuyun-deep-review/)。
:::
` : ''}

## ${h2Titles.s2}

${pkgAnalysisNarrative}

<PackageTable slug="${b.slug}" />

${staticPkgSection}

${histPkgSection}

## ${h2Titles.s3}

${perfNarrative}

<NetworkPathObservatory slug="${b.slug}" />

<PerformanceMonitoringReport slug="${b.slug}" />

${perf?.measuredBatch ? `
### 2026-08-11 测速证据档案摘要
- **测试时间戳**：\`${perf.measuredBatch.testedAt}\`（Asia/Shanghai）
- **显示协议 / 工具**：\`${perf.measuredBatch.protocolDisplayed}\` / \`${perf.measuredBatch.toolFamily}\`
- **审核状态**：\`${perf.measuredBatch.reviewStatus}\`（详见 [2026-08-11 16家测速批次报告](/reviews/speedtest-batch-2026-08-11/)）
` : ''}

## ${h2Titles.s4}

${streamNarrative}

<ServiceAvailabilityMatrix slug="${b.slug}" />

- **档案记载支持（Vendor Data）**：${supportedList.length ? supportedList.join('、') : '无逐项确认记录'}
- **档案记载视节点而定（Partial）**：${partialList.length ? partialList.join('、') : '无'}
- **未逐项测试 / 历史记录（Not Tested / Historical）**：${notTestedList.length ? notTestedList.join('、') : '无'}

## ${h2Titles.s5}

### 适合关注 ${b.name} 的场景与前提
- ${b.clientMode.supportsThirdPartySub === true ? `需要开放第三方标准订阅（可在 Clash Verge Rev、v2rayN、Shadowrocket、Karing 与 OpenClash 软路由自由切换）的多设备及规则分流用户。` : (b.clientMode.mode === 'exclusive-only' ? `仅需在手机或桌面安装官方专属应用登录即用、明确无需自行折腾 Clash/Shadowrocket 订阅导出及软路由接管的轻量用户。` : `建议购买前先行免费注册核实 ${b.name} 控制台是否提供标准第三方订阅导出按钮的谨慎考察者。`)}
- ${b.hasPackageTable ? `明确需要比对月付、年付或一次性不限时具体总支出、流量清零规则并据此衡量自身消耗斜率的预算规划者。` : `愿意按本所规范从最低单月或基础体验档起步、在公式未披露完整前坚决避免一次性投入长期年付资金的测试型用户。`}

### 需重点规避的限制与风控提醒
${(risk?.notes || []).map((n) => `- ${n}`).join('\n')}
- **客户端实操与兼容性提示**：${clientWorkflowNarrative}
- **应急与防失联备胎配置建议**：不论选用哪家品牌作为主用通道，长期工作或学习高度依赖跨境连接的用户都建议在客户端备用槽额外搭配一份低门槛的不过期一次性流量包作为容灾安全垫（详参 [备用一次包搭配指南](/guides/backup-onetime-airport/)），防止遭遇局部域名波动或主线临时维护时全面断网。

${histRecs.length > 0 ? `### 历史价格与数据冲突复核\n${histRecs.map((h) => `- **${h.type}（${h.recordedAt}）**：旧记录「${h.historicalValue}」 vs 当前「${h.currentRecord}」——${h.note}`).join('\n')}` : ''}

## ${h2Titles.s6}

${faq.map((item) => `<details>\n<summary>${item.q}</summary>\n<p>${item.a}</p>\n</details>`).join('\n\n')}

## ${h2Titles.s7}

- [在横向比较器中并排对比 ${b.name}](/compare/)
- [使用套餐成本计算器核对 ${b.name} 单位流量成本](/pricing/)
- [查看全平台代理客户端兼容库（23款工具档案）](/clients/)
- [阅读机场年付折算陷阱与防跑路风险指南](/guides/annual-vs-monthly-trap/)

同类可比品牌档案：
${peers}
`;

  const outFile = path.join(dir, 'index.md');
  if (fs.existsSync(outFile) && fs.readFileSync(outFile, 'utf8').includes('data-topic-content')) {
    continue;
  }
  fs.writeFileSync(outFile, md.trim() + '\n', 'utf8');
}

// Generate 10 priority client pages
for (const c of clients.filter((x) => x.isPriority)) {
  const dir = path.join(CLIENTS_OUT, c.slug);
  fs.mkdirSync(dir, { recursive: true });

  const compatibleBrands = brands
    .filter((b) => b.status === 'active' && b.clientMode.supportsThirdPartySub === true)
    .slice(0, 6)
    .map((b) => `- [${b.name}（${b.clientMode.label}）](/brands/${b.slug}/)`)
    .join('\n');

  const title = `${c.name} 官方下载、支持协议与机场订阅配置指南（2026）`;
  const description = `${c.name}（${c.category}｜内核 ${c.core}）支持平台 ${c.platforms.join('、')}，梳理官方地址、维护状态、订阅格式及常见故障排查。`;

  const faq = [
    {
      q: `${c.name} 支持哪些操作系统与代理协议？`,
      a: `根据 2026-12-05 核查资料，${c.name} 支持 ${c.platforms.join('、')}，支持协议涵盖 ${c.protocols.join('、')}。`,
    },
    {
      q: `支持 ${c.name} 是否等于所有机场都能直接导入？`,
      a: `不是。部分机场（如隐形人、飞猫云、灵猫网络、SOGO云等）主打专属客户端，并不提供 Clash 或通用订阅链接；下单前需确认机场是否提供第三方订阅。`,
    },
  ];

  const md = `---
title: ${yamlStr(title)}
description: ${yamlStr(description)}
schemaType: SoftwareApplication
clientName: ${yamlStr(c.name)}
operatingSystems: ${yamlStr(c.platforms.join(', '))}
updatedAt: ${yamlStr(c.lastChecked)}
faq:
${faq.map((item) => `  - q: ${yamlStr(item.q)}\n    a: ${yamlStr(item.a)}`).join('\n')}
---

# ${c.name}｜客户端实体档案与使用指南

> **核心结论（Answer-First）**：${c.summary} 本页最近核验日期为 \`${c.lastChecked}\`，来源：${c.source}。

${c.warning ? `::: warning 安全与授权提示\n${c.warning}\n:::` : ''}

## 一、基础参数与官方核验信息

| 参数项 | 档案内容 |
|---|---|
| 实体编号 | \`${c.id}\` |
| 软件分类 | ${c.category}（GUI / Core / RouterPlugin） |
| 代理内核 | \`${c.core}\` |
| 支持平台 | ${c.platforms.join('、')} |
| 支持协议 | ${c.protocols.join('、')} |
| 订阅格式 | ${c.subscriptionFormats.join('、')} |
| 授权/收费 | ${c.pricing} |
| 维护状态 | ${c.maintenanceStatus} |
| 官方地址 | ${c.officialUrl ? `[官方仓库/页面 ↗](${c.officialUrl})` : '待核实'} |

## 二、平台安装与配置要点

- **核心提示**：${c.notes}
- **重要边界**：客户端支持某种协议（例如 VLESS 或 Hysteria 2），不代表某家机场必然下发对应协议的订阅；同时部分仅提供专属端登录的机场无法直接在 ${c.name} 中导入使用。

## 三、常见导入步骤（通用流程）

1. 通过上方**官方仓库/商店链接**核对发布者并下载对应系统架构（如 Windows x64、macOS Apple Silicon vs Intel、Linux DEB/AppImage）。
2. 从已购机场后台复制支持 ${c.subscriptionFormats[0]} 的**订阅链接**（优先一键导入或复制 URL 粘贴到配置文件/订阅管理）。
3. 更新订阅拉取节点后，开启系统代理或按需开启 TUN 模式（路由器端请参考防火墙与 DNS 接管说明）。
4. 若遇更新失败、节点超时或规则不生效，请前往 [故障排查手册](/troubleshooting/) 逐步定位。

## 四、档案记载支持第三方订阅的部分机场参考

> 下方列表仅列举资料中明确提及支持第三方订阅导入的在售品牌，实际客户端下发政策以品牌当前后台为准。

${compatibleBrands}

## 五、常见问题

${faq.map((item) => `### ${item.q}\n${item.a}`).join('\n\n')}

## 六、相关延伸

- [返回全平台代理客户端知识库](/clients/)
- [阅读订阅导入与客户端配置指南](/guides/subscription-setup/)
- [查看网络协议与线路百科](/network/)
`;

  const outFile = path.join(dir, 'index.md');
  if (fs.existsSync(outFile) && fs.readFileSync(outFile, 'utf8').includes('data-topic-content')) {
    continue;
  }
  fs.writeFileSync(outFile, md.trim() + '\n', 'utf8');
}

// Generate visible HTML Sitemap at docs/sitemap/index.md
const SITEMAP_DIR = path.resolve(process.cwd(), 'docs/sitemap');
fs.mkdirSync(SITEMAP_DIR, { recursive: true });
const activeBrands = brands.filter((b) => b.status === 'active');
const histBrands = brands.filter((b) => b.status === 'historical');
const priorityClients = clients.filter((c) => c.isPriority);

const sitemapMd = `---
title: 全站 HTML 网站地图（GOOD AIRPORT V5.0）
description: 好用机场（haoyongjichang.biz）全部公开可索引路由可见目录，包含一级支柱专题、二级深度专题、三级长尾文章、决策工具、信任页与 33 家实体品牌档案。
schemaType: Article
publishedAt: "2026-12-05"
updatedAt: "2026-12-05"
---

# 全站 HTML 网站地图（HTML Sitemap）

> **索引导航导语（Answer-First）**：本页汇总 \`https://haoyongjichang.biz\` 的全部公开专栏、38 篇万字级深度内容、6 大交互工具、E-E-A-T 信任页与 33 家品牌实体档案，方便用户与搜索引擎爬虫按真实内容层级快速直达。机器可读 XML 地图位于 [\`/sitemap.xml\`](/sitemap.xml)。

## 一、品牌首页、E-E-A-T 信任页与交互决策工具

- [首页｜好用机场 GOOD AIRPORT（商业主推、核心导航与消费入口）](/)
- [关于好用机场｜研究定位、5级证据体系与商业利益披露](/about/)
- [隐私保护与免责声明｜零追踪代码承诺与消费风险边界](/disclaimer/)
- [6 大消费决策与性能探索工具中心](/tools/)
- [多品牌机场横向比较器（自由对比 2–4 家品牌）](/compare/)
- [全站搜索（Pagefind 静态全文检索，不纳入搜索引擎索引）](/search/)

## 二、一级核心支柱专题（10 / 10）

- [机场推荐专题（商业展示位 #1–#14 与客观分离说明）](/recommend/)
- [33 家机场品牌统一数据库](/brands/)
- [套餐价格体系与每 GB 单位成本计算器](/pricing/)
- [全平台代理客户端兼容性知识库（23 款实体）](/clients/)
- [深度评测与可追溯测速档案枢纽](/reviews/)
- [使用指南与新手避坑知识体系](/guides/)
- [网络线路与代理协议百科（IEPL / IPLC / VLESS / BGP）](/network/)
- [AI 工具（ChatGPT / Claude / Gemini）与流媒体场景专题](/ai/)
- [风险预警与 4 家历史归档品牌数据库](/risk/)
- [常见故障、订阅报错与客户端排查手册](/troubleshooting/)

## 三、二级专题枢纽与 10 款重点客户端指南（14 / 14）

- [光速云（第一主推）万字深度评测报告](/reviews/guangsuyun-deep-review/)
- [2026 新手选购机场与防踩坑指南](/guides/beginner-buying-guide/)
- [2026-08-11 16 家机场测速实测批次报告](/reviews/speedtest-batch-2026-08-11/)
- [全平台订阅导入与客户端配置标准指南](/guides/subscription-setup/)
${priorityClients.map((c) => `- [${c.name}（${c.category} · ${c.core}）使用与配置专题](/clients/${c.slug}/)`).join('\n')}

## 四、三级长尾深度对比与避坑文章（14 / 14）

### A 集群：光速云核心对比与实操
- [光速云 vs 暮光加速：20–25 元专线、订阅政策与一次包对比](/compare/gsy-vs-muguang/)
- [光速云 vs 星岛梦：同为 2020 年老牌 25 元 150G+ 档位怎么选](/compare/gsy-vs-xingdaomeng/)
- [光速云 99 元轻量版 vs 147 元永久套餐（致敬斯诺克147）精算](/reviews/gsy-99-vs-147/)
- [光速云极速版 25 元月付 vs 流光版 34 元套餐性价比实算](/reviews/gsy-jisu-vs-liuguang/)
- [光速云新人优惠码 AMM 适用范围与不打折套餐明细核对](/reviews/gsy-coupon-amm-guide/)
- [光速云 680 元定制版 500GB 独立原生 IP 跨境业务沟通前置清单](/reviews/gsy-custom-680/)
- [光速云如何配置 Clash Verge Rev 与 Shadowrocket 分流 ChatGPT/Claude](/guides/gsy-ai-split-rules/)
- [光速云自研客户端与第三方订阅切换边界及设备限制解读](/guides/gsy-client-vs-sub/)

### B 集群：新人避坑、测速、备胎与风控
- [2026 年第一次买机场怎么看“年付折算”和“全年总流量包”陷阱](/guides/annual-vs-monthly-trap/)
- [专属客户端机场 vs 开放 Clash 订阅机场，纯新手到底怎么选](/guides/exclusive-vs-thirdparty/)
- [校园网、移动宽带与电信联通选机场线路有哪些真实差异](/guides/isp-route-matching/)
- [买完机场第一周晚高峰怎么测：RTT、丢包、4K 起播与 AI 验证五步法](/guides/first-week-testing/)
- [备用一次性不过期机场怎么搭：主备切换与防失联气囊预算指南](/guides/backup-onetime-airport/)
- [机场买完连不上或怀疑要跑路时，如何保存凭证与快速迁移备用节点](/risk/airport-exit-signals/)

## 五、33 家机场品牌实体数据库（在售 ${activeBrands.length} 家 ＋ 历史归档 ${histBrands.length} 家）

### 在售品牌档案（${activeBrands.length} 家）
${activeBrands.map((b) => `- [${b.name}（档案 #${b.archiveOrder}${b.commercialOrder ? `｜商业位 #${b.commercialOrder}` : ''}｜${b.entryPriceSummary}）](/brands/${b.slug}/)`).join('\n')}

### 历史归档品牌（${histBrands.length} 家 · status: historical，不参与推荐）
${histBrands.map((b) => `- [${b.name}（档案 #${b.archiveOrder}｜历史档案非在售）](/brands/${b.slug}/)`).join('\n')}
`;

fs.writeFileSync(path.join(SITEMAP_DIR, 'index.md'), sitemapMd.trim() + '\n', 'utf8');
console.log(`Generated ${brands.length} brand pages in docs/brands/ and ${clients.filter((x) => x.isPriority).length} client pages in docs/clients/ (+ HTML sitemap)`);
