<div align="center">
  <img src="docs/public/avatar.webp" alt="好用机场 GOOD AIRPORT Logo" width="88" height="88" style="border-radius: 50%;" />
  <h1>好用机场｜GOOD AIRPORT V2.0</h1>
  <p><strong>机场选择与数据研究所 · 独立品牌、统一实体数据库与 SEO/GEO/AEO 搜索基础设施工程</strong></p>

  <p>
    <a href="https://haoyongjichang.biz"><img src="https://img.shields.io/badge/Domain-haoyongjichang.biz-D66B48?style=flat-square" alt="Domain" /></a>
    <img src="https://img.shields.io/badge/VitePress-1.6.4-252B28?style=flat-square" alt="VitePress" />
    <img src="https://img.shields.io/badge/Vue-3.5-829481?style=flat-square" alt="Vue 3.5" />
    <img src="https://img.shields.io/badge/Pagefind-Static%20Search-252B28?style=flat-square" alt="Pagefind" />
    <img src="https://img.shields.io/badge/Deploy-Cloudflare%20Pages-F38020?style=flat-square" alt="Cloudflare Pages" />
    <img src="https://img.shields.io/badge/Privacy-0%20Tracking-829481?style=flat-square" alt="Zero Tracking" />
  </p>

  <p>
    <em>「好不好用，不只看宣传。看套餐、看线路、看兼容性，也看真实使用证据。」</em>
  </p>
</div>

---

## 一、项目定位与核心工程目标

**好用机场（GOOD AIRPORT｜机场选择与数据研究所）** 不是传统换皮导航页、情绪化排行榜或单一推广落地页，而是一套面向中文跨境网络消费决策的 **数据驱动编辑媒体与消费决策工作台（GOOD CHOICE EDITORIAL + DATA JOURNALISM）**。

项目以 **单一结构化 JSON 数据底座（Single Source of Truth）** 驱动全站品牌档案、套餐价格、历史价格冲突、客户端兼容性、网络测速快照、流媒体/AI 状态与 6 大交互工具，通过严格的构建期与静态审计门禁保证**商业展示顺序（`commercialOrder`）与客观性能证据彻底隔离**、**年付折算与实际付款严格区分**、**未知与缺表字段显式透明**。

### 核心视觉体系（Independent Site DNA）

- **编辑主题基调**：纸白 `#F3F0E8` · 墨黑 `#252B28` · 陶土橙 `#D66B48` · 灰绿 `#829481` · 暖灰 `#D4CEC1`
- **观测仪表子风格**：性能测试、线路观测与可用性矩阵模块采用 **Dark Network Observatory** 深海军蓝/深灰蓝专业数据可视化设计

---

## 二、核心架构指标与知识体系规模

| 维度 | 当前已构建与严格验收规模 | 说明 |
|---|---|---|
| **实体数据库底座** | **`33`** 家机场品牌 · **`225`** 档套餐 · **`23`** 款代理客户端 | 统一存放于 `docs/data/*.json`（13 份数据表），含 `4` 家严格隔离的 `historical` 历史归档品牌 |
| **万字级深度内容体系** | **`38`** 篇核心深度页全部通过 **`>= 10,000` 去重有效汉字** | 10 篇一级支柱专题 ＋ 14 篇二级专题与客户端指南 ＋ 14 篇三级长尾精算与避坑专篇（`dup=0`） |
| **交互消费决策工具** | **`6`** 个真数据交互组件 + **`4`** 类 Dark Observatory 图表 | 机场选择助手、套餐成本计算器、多品牌横向比较器、性能证据浏览器、客户端兼容性查询、历史数据查询 |
| **全站静态与索引规模** | **`84`** 个静态 HTML · **`77`** 个公开可索引 Sitemap URL | Pagefind 全本地离线检索索引 `83` 页 / `96,812` 词；HTML 网站地图 [`/sitemap/`](docs/sitemap/index.md) 全量同步 |
| **防内耗与内链图谱** | **`6,741`** 条全站链接边 · **`0`** 死链 / **`0`** 孤立页 | 商业外链 100% 标注 `rel="nofollow sponsored noopener"`；Title/H1/正文 3-gram 重复度 `0` |
| **E-E-A-T 与隐私** | 公开 `/about/` 与 `/disclaimer/` · **0 第三方追踪脚本** | 无 GA4 / 无百度统计 / 无广告追踪像素；工具纯浏览器本地离线运行 |

---

## 三、技术栈与仓库目录结构

- **核心框架**：[VitePress 1.6.4](https://vitepress.dev/) + Vue 3.5 + TypeScript + 原生 CSS
- **全文检索**：Pagefind 1.6.0（纯静态 WASM 检索，构建期自动生成）
- **部署目标**：Cloudflare Pages（内置 `_redirects`、` _headers`）兼顾 Apache `.htaccess`

```text
haoyongjichang.biz/
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts                # 主域、Nav/Sidebar、Breadcrumb/Article/FAQPage/ItemList Schema 与验证开关
│   │   └── theme/                    # 原创 Site DNA 样式、Layout.vue（面包屑 / 相关阅读 / 页脚）与 10+ Vue 决策工具组件
│   ├── about/ & disclaimer/          # E-E-A-T 研究方法论、5 级证据分级与零追踪免责声明
│   ├── brands/                       # 33 家实体数据库与动态生成的多原型防同质化品牌档案
│   ├── clients/                      # 全平台代理客户端知识库 + 10 款重点客户端万字专题
│   ├── compare/ & pricing/ & tools/  # 横向比较器、套餐成本精算与 6 大交互决策工具中心
│   ├── guides/ & reviews/ & network/ # 教程体系、深度评测（含 08-11 测速批次）与线路/协议百科
│   ├── recommend/ & ai/ & risk/      # 商业分离推荐体系、AI/流媒体边界与跑路止损风控档案
│   ├── reports/                      # 内部工程/QA/SEO 审计报告（HTML + X-Robots-Tag 双重 noindex, follow）
│   ├── sitemap/ & search/            # 自动同步 HTML 网站地图与 Pagefind 全站检索页（search 设 noindex）
│   ├── data/                         # 13 份统一结构化 JSON 数据底座与全站内链关系图谱 site_relations.json
│   └── public/                       # _redirects、_headers、.htaccess、robots.txt、avatar.webp 与只读测速原图证据
├── scripts/
│   ├── build-all.mjs                 # 一键全流程构建流水线（数据校验 → 关系生成 → 页面生成 → VitePress → Pagefind → Sitemap → SEO门禁）
│   ├── build-data.mjs                # 原始档案解析器（无外部源文件环境变量时自动安全复用仓库内 docs/data/*.json）
│   ├── audit-pillar-content.mjs      # 一级支柱专题万字级有效汉字严格门禁（--strict）
│   ├── audit-secondary-content.mjs   # 二级专题与客户端指南万字级去重审计门禁（--strict）
│   ├── audit-third-level-content.mjs # 三级长尾深度文章万字级去重审计门禁（--strict）
│   ├── audit-site-content-links.mjs  # 全站链接图谱、孤立页、回归保护、同质化与商业外链合规门禁（--strict）
│   ├── audit-prelaunch-seo.mjs       # 上线前 SEO V5.0 四重总门禁审计（A/B/C/D Gates）
│   └── seo-audit.mjs                 # 唯一 Meta / Canonical / JSON-LD / Hidden-FAQ 可见性与外链属性构建期校验
├── reports/                          # 机器可读审计台账（JSON/CSV）与上线前验收文档（不进入公开构建产物）
└── research/                         # 关键词映射（keyword-map.csv）与内链矩阵（internal-link-map.csv）
```

---

## 四、本地开发、构建与严格审计门禁

### 1. 安装依赖与本地开发预览

```bash
npm install
npm run dev       # 启动本地开发服务器 (http://localhost:5173)
npm run build     # 执行全链路生产构建与 SEO 审计，产物输出至 docs/.vitepress/dist
npm run preview   # 本地预览生产静态产物 (http://localhost:4173)
```

### 2. 五重自动化严格审计门禁

每次重大内容更新或发版前，建议依次运行以下全部严格门禁（任意不达标均返回非零退出码）：

```bash
node scripts/audit-pillar-content.mjs --strict       # 校验 10/10 一级专题 >= 10,000 有效汉字
node scripts/audit-secondary-content.mjs --strict    # 校验 14/14 二级/客户端专题 >= 10,000 有效汉字且 dup=0
node scripts/audit-third-level-content.mjs --strict  # 校验 14/14 三级长尾专题 >= 10,000 有效汉字且 dup=0
npm run audit:links                                  # 校验全站内链图谱、0 死链、0 孤立页、0 万字退化与商业 rel 属性
npm run audit:prelaunch                              # 上线前 SEO V5.0 总验收（输出 prelaunch-seo-validation.json）
```

> 若后续需从本地原始脱敏数据源重新解析刷新 `docs/data/*.json`，可在执行 `npm run data:build` 前设置环境变量 `GA_SOURCE_DIR=<本地原始资料目录>`；在 CI / Cloudflare Pages 构建环境中未设置该变量时，脚本会自动安全复用仓库内已提交验证的 `docs/data/*.json`。

---

## 五、Cloudflare Pages 部署与搜索引擎接入

- **构建命令**：`npm run build`
- **构建输出目录**：`docs/.vitepress/dist`
- **自定义域名配置**：绑定 `haoyongjichang.biz` 及 `www.haoyongjichang.biz`（已通过 `docs/public/_redirects` 自动 `301` 规范化至裸域 HTTPS，保留完整路径与查询参数，且不回退 404 为首页 HTML）。
- **可选站长所有权 Meta 环境变量**：在 Cloudflare Pages → *Settings → Environment variables* 按需配置后重新构建即可自动注入（未配置时绝不输出空白或占位符）：
  - `VITE_GSC_VERIFICATION`（`google-site-verification`）
  - `VITE_BING_VERIFICATION`（`msvalidate.01`）
  - `VITE_BAIDU_VERIFICATION`（`baidu-site-verification`）
  - `VITE_SHENMA_VERIFICATION`（`shenma-site-verification`）
- **详细上线检查步奏**：请参阅 [`reports/search-platform-setup.md`](reports/search-platform-setup.md) 与 [`reports/prelaunch-final-report.md`](reports/prelaunch-final-report.md)。

---

## 六、证据分级与免责原则

1. **五级证据严格标识**：全站区分 `Verified`（核验建档）、`Measured`（原始截图与采集时间戳）、`Vendor Data`（品牌方公开声明）、`User Provided`（非晚高峰用户文字记录）及 `Historical`（已归档非在售记录），绝不将商家宣传语直接作为仪器实测结论。
2. **商业分离原则**：`commercialOrder`（1–14）仅体现商业展示排序，不代表客观测速或安全性排名；所有合作注册入口严格标记 `rel="nofollow sponsored noopener"`。
3. **非官方免责**：本站为独立研究评测与数据索引站点，非任何机场官方运营主体，不代收款亦不对第三方服务的退款、隐私政策或长期可用性提供担保。
