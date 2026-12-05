# 全站二级专题（Topic Hub）升级前审计报告

**审计时间**：2026-12-05  
**继承基线**：已保留一级专题万字级成果（`/recommend/` 10,932 字、`/pricing/` 10,716 字、`/brands/` 10,289 字）及 33 家 `/brands/{slug}/` 实体页面。  
**统计脚本**：`node scripts/audit-secondary-content.mjs`

## 一、14 个二级专题基线诊断总表

| ID | 优先级 | 规范 URL | 所属一级 | 主关键词 | 升级前去重汉字 | 差额 | 基线诊断 |
|---|---|---|---|---|---:|---:|---|
| `sec-01` | **S** | `/reviews/guangsuyun-deep-review/` | `/reviews/` | 光速云深度评测 | 1,807 | 8,193 | 已含 7 档与 5 张原图，需大幅深化单价模型、Gomami/DMIT/NEBURST 解读、双轨客户端实操与同价位逐一比较 |
| `sec-02` | **S** | `/guides/beginner-buying-guide/` | `/guides/` | 新手购买机场指南 | 492 | 9,508 | 仅有 4 步短要点，缺设备/网络/流量约束盘点、定价话术拆解、首周实测与止损方法论 |
| `sec-03` | **S** | `/reviews/speedtest-batch-2026-08-11/` | `/reviews/` | 机场测速报告2026 | 287 | 9,713 | 仅有 6 条局限列表与表格，缺测速工具族、Shadowsocks vs VLESS 工具差异与样本读图方法 |
| `sec-04` | **A** | `/guides/subscription-setup/` | `/guides/` | 机场订阅导入教程 | 357 | 9,643 | 仅有 4 步通用列表，缺 YAML/Base64/sing-box JSON 格式差异与各系统导入细节 |
| `sec-05` | **A** | `/clients/clash-verge-rev/` | `/clients/` | Clash Verge Rev下载与使用教程 | 513 | 9,487 | 模板化短档案，缺 Mihomo 内核、TUN 模式、覆写脚本、macOS 芯片架构与分流排障 |
| `sec-06` | **A** | `/clients/shadowrocket/` | `/clients/` | Shadowrocket小火箭使用教程 | 578 | 9,422 | 模板化短档案，缺外区 Apple ID 合规购买警示、策略组、按需求分流与节点测延迟 |
| `sec-07` | **A** | `/clients/v2rayn/` | `/clients/` | v2rayN下载与配置教程 | 524 | 9,476 | 模板化短档案，缺多核心切换（Xray/sing-box/Mihomo）、.NET 运行时与路由规则 |
| `sec-08` | **A** | `/clients/v2rayng/` | `/clients/` | v2rayNG安卓配置教程 | 522 | 9,478 | 模板化短档案，缺分应用代理、省电后台保活与基础分流配置 |
| `sec-09` | **A** | `/clients/sing-box/` | `/clients/` | sing-box配置与官方客户端 | 529 | 9,471 | 模板化短档案，缺 SFI/SFA/SFM 官方端、原生 JSON 订阅转换边界 |
| `sec-10` | **A** | `/clients/openclash/` | `/clients/` | OpenClash软路由配置教程 | 553 | 9,447 | 模板化短档案，缺旁路由/主路由架构、fw4 nftables、Fake-IP 与 Redir-Host 对比 |
| `sec-11` | **B** | `/clients/flclash/` | `/clients/` | FlClash下载与订阅导入 | 511 | 9,489 | 模板化短档案，需深化跨端一致操作与协议兼容细节 |
| `sec-12` | **B** | `/clients/hiddify/` | `/clients/` | Hiddify全平台使用教程 | 525 | 9,475 | 模板化短档案，需深化多协议自动选点与远程配置原理 |
| `sec-13` | **B** | `/clients/karing/` | `/clients/` | Karing客户端使用教程 | 511 | 9,489 | 模板化短档案，需深化多订阅合并与新手引导边界 |
| `sec-14` | **B** | `/clients/stash/` | `/clients/` | Stash iOS Clash配置教程 | 537 | 9,463 | 模板化短档案，需深化 iCloud 同步、Clash YAML 覆写与苹果生态协同 |

## 二、实体页面边界确认（不混入二级专题）
- 33 个 `/brands/{slug}/` 页面按第 03 节归类为 **Entity Page（实体知识页面）**，保留其现有结构与统一 JSON 数据驱动逻辑。
