# 一级专题万字级 Pillar Page 升级阶段报告（2026-12-05）

## 一、核心检查口径与自动化脚本

- **审计脚本**：`scripts/audit-pillar-content.mjs`
- **执行命令**：`node scripts/audit-pillar-content.mjs`（全量）/ `node scripts/audit-pillar-content.mjs --url /recommend/`（单页严格模式）
- **严格统计口径**：直接读取 `docs/.vitepress/dist/` 中实际构建输出的静态 HTML 内 `<div data-pillar-body>` 区域，剥离 `<script>`、`<style>`、`<table>`、`<thead>`、`<tbody>`、`<pre>`、`<code>`、`<button>`、`<nav>`、`<header>`、`<footer>`、`<h1>`–`<h6>`、`.ga-observatory` 与 `.ga-card`，仅提取 `<p>`、`<li>`、`<blockquote>` 去重段落，采用 Unicode `\p{Script=Han}` 精确计数有效中文汉字。

## 二、全站一级专题升级前后对照总表

| 优先级 | 真实 URL | 专题名称 | 升级前有效汉字 | 当前有效汉字 | 门槛状态（≥10,000） | 当前状态 |
|---|---|---|---:|---:|---|---|
| **S** | `/recommend/` | 机场推荐专题 | 483 | **10,932** | **PASS**（+932） | **已验收**（12 实质 H2 章节） |
| **S** | `/pricing/` | 价格套餐专题 | 393 | **10,716** | **PASS**（+716） | **已验收**（12 实质 H2 章节） |
| **S** | `/brands/` | 33家品牌库专题 | 290 | **10,289** | **PASS**（+289） | **已验收**（16 实质 H2 章节） |
| **S** | `/clients/` | 全平台客户端知识库 | 396 | 396 | FAIL（缺 9,604） | **待处理**（下一批续做首站） |
| **A** | `/reviews/` | 深度评测专题 | 209 | 209 | FAIL（缺 9,791） | 待处理 |
| **A** | `/guides/` | 使用指南专题 | 269 | 269 | FAIL（缺 9,731） | 待处理 |
| **A** | `/network/` | 网络线路与协议百科 | 120 | 120 | FAIL（缺 9,880） | 待处理 |
| **A** | `/ai/` | AI与流媒体场景专题 | 464 | 464 | FAIL（缺 9,536） | 待处理 |
| **B** | `/risk/` | 风险预警与历史档案 | 343 | 343 | FAIL（缺 9,657） | 待处理 |
| **B** | `/troubleshooting/` | 故障排查专题 | 528 | 528 | FAIL（缺 9,472） | 待处理 |

## 三、豁免万字正文门槛的功能与首页路由（4 个）

- `/`：品牌首页（遵循既有 Site DNA 视觉门面与多专题分发职责）
- `/tools/`：纯消费决策交互工具中心（6 大交互工具聚合页）
- `/compare/`：纯多品牌横向对比交互工具页
- `/search/`：Pagefind 全站静态检索功能页

## 四、已验收 S 级专题核心信息增量摘要

1. **`/recommend/`（`docs/recommend/index.md`，10,932 有效汉字）**：
   - 建立商业展示顺序（1–14 位）与客观证据分离框架，登记 13 vs 14 标题数量差异与 4 家历史品牌隔离边界；
   - 详尽拆解第一主推「光速云」7 档套餐、客户端双轨与证据透明度、2–10 位重点梯队、小明 Cloud 年总量及快狸一次性订阅限制、11 家缺表品牌核验逻辑；
   - 建立 4 档实际付款现金预算模型、专属端 vs 第三方订阅选型、4 大使用场景匹配、2026-08-11/10-19 测速解读与购前 7 步核验流程。
2. **`/pricing/`（`docs/pricing/index.md`，10,716 有效汉字）**：
   - 彻底区分实际现金付款、年付折算月均、一次性不过期总量包与 365 天全年总量池 4 种口径；
   - 给出每 GB 有效单价算法（倍率、月均真实消耗、优惠码豁免范围）、光速云 7 档盈亏平衡拆解、17 家明盘月付入门与 16 家年付小包对比、12 家缺表不推算规则、9 家一次性流量精算及微风/隐形人/U1S1/灵猫/Firefly 历史冲突追溯。
3. **`/brands/`（`docs/brands/index.md`，10,289 有效汉字）**：
   - 解释 33 家实体唯一建档与双序号分离体系、三大状态分层、6 级证据徽章语言、客户端政策与协议图谱、2020–2023 成熟梯队 vs 2024–2025 同质化“5.6元档”辨析、4 家历史品牌详情、节点地域/多设备/支付/客服/优惠码适用边界与 3 种用户实操筛选演示。

## 五、本轮修改文件与构建结果

- 新增/更新脚本与台账：`scripts/audit-pillar-content.mjs`、`reports/pillar-page-audit.md`、`reports/pillar-content-matrix.md`、`reports/pillar-upgrade-progress.json`、`reports/pillar-final-report.md`
- 升级专题文件：`docs/recommend/index.md`、`docs/pricing/index.md`、`docs/brands/index.md`
- 完整构建结果：`npm run build` 退出码 `0`（VitePress 构建 5.29s、0 死链；Pagefind 索引 65 页 / 17,006 词；`sitemap.xml` 61 个公开 URL；`seo-audit.mjs` 检查 66 份 HTML，0 错误）。

## 六、断点续做计划（下一阶段）

- 所有断点进度已持久化保存至 `reports/pillar-upgrade-progress.json`。
- 下一轮继续执行时，直接从剩余 1 个 S 级专题 **`/clients/`（全平台客户端知识库，当前 396 字）** 起步，随后依次完成 A 级（`/reviews/`、`/guides/`、`/network/`、`/ai/`）与 B 级（`/risk/`、`/troubleshooting/`），每完成一个专题即通过 `node scripts/audit-pillar-content.mjs --url <url>` 达标验收。
