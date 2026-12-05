# 搜索引擎平台接入与手动上线操作清单（GOOD AIRPORT｜haoyongjichang.biz）

> **重要执行边界**：以下清单用于网站正式部署到 Cloudflare Pages 且通过线上 HTTPS HTTP 核查之后的人工站长配置动作。**当前尚未获取生产托管与站长平台账号权限，因此所有平台状态均如实登记为 `not-configured` / `awaiting-deployment`，绝不编造任何验证码或收录结果。**

---

## 第一阶段：Cloudflare Pages 部署与域名 HTTP 核验

1. **上传或连接仓库构建**：
   - 构建命令：`npm run build`
   - 构建输出目录：`docs/.vitepress/dist`
   - Node.js 版本：建议 `20` 或 `22`（当前本地验证环境运行 Node v24）
2. **自定义域与 DNS / SSL / 重定向确认**：
   - 在 Cloudflare Pages 项目 → **Custom domains** 添加主域名 `haoyongjichang.biz` 及 `www.haoyongjichang.biz`；
   - 在 **SSL/TLS → Overview** 确认模式为 `Full (strict)`，启用 **Always Use HTTPS**；
   - 验证 `docs/public/_redirects` 与 `_headers` 已在生产域生效（务必使用 `curl -I` 实测下面 5 项，不以本地目录存在代替线上验证）：
     ```powershell
     curl.exe -I https://haoyongjichang.biz/
     curl.exe -I https://www.haoyongjichang.biz/brands/guangsuyun/
     curl.exe -I https://haoyongjichang.biz/sitemap.xml
     curl.exe -I https://haoyongjichang.biz/robots.txt
     curl.exe -I https://haoyongjichang.biz/this-page-does-not-exist-probe
     ```
     - 预期结果：`/` 与 `/sitemap.xml` 与 `/robots.txt` 返回 **HTTP 200**；`www.haoyongjichang.biz/...` 返回 **HTTP 301** 至裸域 `https://haoyongjichang.biz/...`；不存在的探针 URL 返回 **真实 HTTP 404**（切勿返回 200 首页）；`/reports/` 与 `/search/` 响应头含 `X-Robots-Tag: noindex, follow`。
3. **Cloudflare WAF / Bot 防护注意事项**：
   - 检查 Cloudflare **Security → Bots / WAF**：切勿开启对全站开启强制 JS Challenge（“I'm Under Attack Mode”），并核实 Verified Bots（Googlebot / Bingbot）未被区域防火墙或限速规则拦截。

---

## 第二阶段：环境变量方式配置站长所有权验证（按需注入）

如果各站长平台采用 **HTML Meta 标签验证**（或您使用 Cloudflare DNS TXT 验证则无需修改代码），可在 Cloudflare Pages → **Settings → Environment variables (Production)** 填入平台颁发的真实验证码并重新触发一次 `npm run build`（代码中已写好条件注入逻辑，未配置前绝不输出空白或占位标签）：

| 搜索平台 | Cloudflare Pages 环境变量名 | 自动生成的 HTML Meta 名称 | 当前状态 |
|---|---|---|---|
| **Google Search Console** | `VITE_GSC_VERIFICATION` | `google-site-verification` | `not-configured`（建议优先使用 Cloudflare DNS TXT 域资源验证） |
| **Bing Webmaster Tools** | `VITE_BING_VERIFICATION` | `msvalidate.01` | `not-configured` |
| **百度搜索资源平台** | `VITE_BAIDU_VERIFICATION` | `baidu-site-verification` | `not-configured` |
| **神马站长平台（可选）** | `VITE_SHENMA_VERIFICATION` | `shenma-site-verification` | `not-configured`（核实平台当前实际提供的验证方式后再填） |

---

## 第三阶段：各大搜索平台提交流程（仅在第一、二阶段线上验收通过后执行）

1. **Google Search Console**（入口：`https://search.google.com/search-console/`）：
   - 选择 **网域资源（Domain）** 输入 `haoyongjichang.biz`（通过 Cloudflare DNS 自动或 TXT 记录完成所有权验证）；
   - 进入 **站点地图（Sitemaps）** 提交：`https://haoyongjichang.biz/sitemap.xml`；
   - 使用 **网址检查（URL Inspection）** 抽检 `/`、`/recommend/`、`/brands/guangsuyun/`、`/reviews/guangsuyun-deep-review/` 与 `/sitemap/` 确认“实时测试可通过且未触发意外 `noindex` / 抓取屏蔽”。
2. **Bing Webmaster Tools**（入口：`https://www.bing.com/webmasters/`）：
   - 可从已验证的 GSC 导入站点，或配置 `VITE_BING_VERIFICATION` / DNS CNAME 验证；
   - 在 **Sitemaps** 页面提交：`https://haoyongjichang.biz/sitemap.xml`；
   - 如后续需高频推新，可按需启用 Bing IndexNow API Key。
3. **百度搜索资源平台**（入口：`https://ziyuan.baidu.com/`）：
   - 添加站点 `https://haoyongjichang.biz`（如选择 HTML 标签验证请将真实值填入 `VITE_BAIDU_VERIFICATION` 后重编部署，或选择文件验证放入 `docs/public/`）；
   - 在 **普通收录 → sitemap**（视账号当前权限开放情况）提交：`https://haoyongjichang.biz/sitemap.xml`，并用自带抓取诊断测试 UA `Baiduspider` 核查首页与专题响应状态。
4. **神马站长平台 / UC / 夸克发现（待核实当前可用性）**：
   - 登录当时可访问的官方站长入口（`https://zhanzhang.sm.cn/` 等，以平台届时现行域名与开放规则为准），确认当前是否继续使用 `shenma-site-verification` 或文件校验；核实后再填入 `VITE_SHENMA_VERIFICATION` 并提交 Sitemap（不预作 UC/夸克 收录承诺）。
