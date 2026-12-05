---
title: GOOD AIRPORT V2.0 QA 核查报告
description: 好用机场（GOOD AIRPORT V2.0）数据真实性、推广合规、桌面端与移动端浏览器验收核查结果。
head:
  - - meta
    - name: robots
      content: noindex, follow
---

# GOOD AIRPORT V2.0（haoyongjichang.biz）QA 核查报告

**核查日期**：2026-12-05  
**适用构建**：`npm run build`（VitePress 1.6.4 + Pagefind 1.6.0）

## 一、数据真实性与合规核查

| 核查项目 | 核查结果 | 说明 |
|---|---|---|
| 33 家实体唯一性 | **通过** | `validate-data.mjs` 验证 33 家唯一 `id` 与唯一 `slug`，无重复路由 |
| 14 个商业展示位 vs 档案顺序 | **通过** | `commercialOrder`（1–14）与 `archiveOrder`（1–33）独立存储；标题「12家」vs 14行差异已标 `pending-confirmation` |
| 光速云第一主推配置 | **通过** | 优惠码 `AMM`，原始链接 `https://sahude.gsyvipaff.com/#/?code=keqgvT5Y`，7档完整套餐已入库 |
| 历史品牌隔离 | **通过** | 宇宙云、灵动云、浪网、边缘节点 EdgeNova 标为 `historical`，不进入推荐榜与活跃推广按钮 |
| 缺失套餐表标注 | **通过** | 12 家缺失完整套餐表品牌在页面与比较器明确显示缺失，未根据月均折算反推总价 |
| 测速与解锁证据分级 | **通过** | 2026-08-11 截图保持只读、`Measured` / `review-required`；2026-10-19 标 `User Provided`；AI/流媒体标 `Vendor Data` / `Partial` / `Not Tested` |
| 推广链接规范 | **通过** | 所有推广入口统一配置 `target="_blank"`、`rel="nofollow sponsored noopener"` 与利益披露 |
| 无虚构/未标注数据 | **通过** | 搜索量标 `未取得`，无捏造测速表、无跨页重复硬编码价格 |

## 二、桌面端与移动端浏览器验收（本地预览服务）

- **控制台与网络**：全站抽检路由 0 个 console 错误、0 个失败网络请求。
- **桌面端（1440×900）**：
  - 首页 Paper White (`#F3F0E8`) + Ink Black (`#252B28`) + Terracotta (`#D66B48`) 视觉、原创 SVG Logo、10 项顶部导航单行完整展示（无溢入更多菜单）。
  - 光速云 7 档套餐表、14 个商业展示位、`PackageCostCalculator` 全部可用。
  - `/brands/` 33 家筛选与搜索正常；`/brands/guangsuyun/` 展开 2026-08-11 原始测速图返回 HTTP 200；`/brands/lingdongyun/` 显示历史警告且无活跃推广按钮；`/compare/`、`/tools/`、`/clients/`、`/search/`（Pagefind 搜索 `光速云` 与 `147`）均正常返回结果。
- **移动端（390×844）**：
  - 首页与 `/brands/guangsuyun/` 无横向文档溢出。
  - 点击移动端汉堡菜单正常展开全屏导航抽屉（`#VPNavScreen` 高度 `776px`），二级「工具与风险」折叠项展开与跳转 `/brands/` 均正常。
