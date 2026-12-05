# GOOD AIRPORT V2.0（haoyongjichang.biz）上线前 SEO 基础设施审计基线（V5.0）

- **审计基准时间**：2026-12-05
- **正式主域名**：`https://haoyongjichang.biz`（裸域 HTTPS）
- **托管目标平台**：Cloudflare Pages（保留 Apache `.htaccess` 兼容配置文件）
- **当前线上状态**：真正尚未正式上线（本地预发布验收完成，等待部署与上线后核验；未部署、未 Git Push、未执行外部提交）

## 一、初始化前基线 vs V5.0 基础设施加固对照

| 检查项 | 前置 V5.0 阶段基线 | 本轮上线前 SEO V5.0 补齐状态 |
|---|---|---|
| Cloudflare Pages 部署重定向与标头 | 仅有 Apache `.htaccess`；缺少 Cloudflare Pages `_redirects` / `_headers` | 已补齐 `docs/public/_redirects`（裸域 HTTPS 301 + 保留路径/查询参数，不设回退首页 SPA 遮盖真实 404）与 `_headers`（安全标头、`/reports/*` 与 `/search/*` 的 HTTP 级 `X-Robots-Tag: noindex, follow`） |
| 搜索引擎站长验证预留机制 | 无集中环境变量预留口 | 在 `docs/.vitepress/config.mts` 通过 `VITE_GSC_VERIFICATION`、`VITE_BING_VERIFICATION`、`VITE_BAIDU_VERIFICATION`、`VITE_SHENMA_VERIFICATION` 按需注入；未设置时绝不写入占位符 |
| XML Sitemap 与 `lastmod` | 统一写死单一构建日期 `2026-12-05`；共 `76` 条 URL | `scripts/generate-sitemap.mjs` 升级为从页面 JSON-LD 读取真实 `dateModified`，纳入全部 `77` 条公开可索引 URL（含 `/sitemap/`），排除 `/reports/*`、`/search/` 与 `404.html` |
| 可见 HTML 网站地图 | 仅依赖侧栏/页脚分发，缺少总览 HTML 网站地图页 | 已由 `scripts/generate-pages.mjs` 自动同步生成 `/sitemap/`（按首页、信任页、一级、二级、三级、工具与 33 家实体分层输出真实 `<a href>`） |
| Hidden FAQ Schema 与 E-E-A-T | 此前已修复 9 条隐藏 FAQ、补齐 `/about/` 与 `/disclaimer/` | 由 `scripts/seo-audit.mjs` 与 `scripts/audit-prelaunch-seo.mjs --strict` 双门禁强校验并维持 **`0`** 误差 |
| 上线前自动化总控审计脚本 | 分散运行 4 个独立检查 | 新增 `scripts/audit-prelaunch-seo.mjs --strict`（`npm run audit:prelaunch`），统一核查 A/B/C/D 四门禁并产出 JSON 校验台账 |

## 二、索引策略与例外清单

- **允许索引（`index, follow`）**：共 `77` 个正式公开 URL（首页 `/`、10 个一级专题、14 个二级/客户端指南、14 个三级长尾深度页、33 个品牌档案页、`/about/`、`/disclaimer/`、`/sitemap/`、`/tools/`、`/compare/`）。
- **`noindex, follow` 隔离入口**：`5` 个工程/索引功能页（`/reports/`、`/reports/build-and-acceptance-report`、`/reports/data-audit-and-diff`、`/reports/qa-report`、`/reports/seo-audit-report` 与 `/search/`），同时受 HTML `<meta name="robots">` 与 Cloudflare `_headers` 的 `X-Robots-Tag` 双重隔离保护。
- **物理禁止爬取**：`/pagefind/`（静态搜索引擎索引块）已在 `robots.txt` 通过 `Disallow: /pagefind/` 明确隔离；全站未阻塞任何 CSS/JS/图像资源。
