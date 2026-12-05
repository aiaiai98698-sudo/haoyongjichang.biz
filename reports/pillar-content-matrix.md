# 一级专题内容矩阵与实体协同规划

最后更新：2026-12-05

| 专题 URL | 优先级 | 独立搜索意图 | 专属核心实体与数据支撑 | 下游二级/三级联动目标 |
|---|---|---|---|---|
| `/recommend/` | S | 2026 商业推荐与多维选型决策 | `commercialOrder` 1–14、33家档案、光速云主推、客户端政策 | `/brands/{slug}/`、`/reviews/guangsuyun-deep-review/`、`/tools/`、`/compare/` |
| `/pricing/` | S | 实际付款、年付折算与流量单价精算 | `packages.json` (225档)、`price_history.json`、缺表12家 | `/brands/guangsuyun/`、`/brands/xiaoming-cloud/`、`/risk/` |
| `/brands/` | S | 33家实体检索、分类体系与档案完整度评估 | `brands.json` (33家)、`audit_meta.json`、4家历史归档 | `/brands/{slug}/`、`/compare/`、`/reviews/speedtest-batch-2026-08-11/` |
| `/clients/` | S | 全平台软件选型、内核差异与安全下载核验 | `clients.json` (23款)、10款重点软件、OS兼容矩阵 | `/clients/{slug}/`、`/guides/subscription-setup/`、`/troubleshooting/` |
| `/reviews/` | A | 测速证据分级、单日快照局限与评测方法 | `performance_tests.json`、`evidence.json`、08-11 & 08-19 实测资产 | `/reviews/guangsuyun-deep-review/`、`/reviews/speedtest-batch-2026-08-11/` |
| `/guides/` | A | 机场入门体系、购前准备与多端配置路线 | 选购逻辑、订阅协议格式、传统VPN对比 | `/guides/beginner-buying-guide/`、`/guides/subscription-setup/` |
| `/network/` | A | 线路架构（IEPL/IPLC/BGP）与协议（VLESS/SS/Trojan/Hy2） | `protocols.json`、`routes.json`、拓扑原理图 | `/ai/`、`/clients/`、`/troubleshooting/` |
| `/ai/` | A | ChatGPT/Claude/Gemini 风控与流媒体地域解锁 | `streaming_tests.json` (33×9矩阵)、原生IP/ASN机制 | `/troubleshooting/`、`/compare/`、`/brands/guangsuyun/` |
| `/risk/` | B | 防跑路、价格冲突追溯与历史品牌隔离 | `risk_records.json`、4家历史品牌（宇宙云/灵动云/浪网/边缘节点） | `/brands/yuzhouyun/`、`/brands/lingdongyun/`、`/guides/beginner-buying-guide/` |
| `/troubleshooting/` | B | 分层故障现象定位与系统级排障流程 | 订阅/DNS/TUN/TLS/AI地区报错/OpenWrt fw4 | `/clients/`、`/network/`、`/ai/` |
