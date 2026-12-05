# 万字级正文与章节保护回归对比报告

- 审计时间：2026-12-05T07:52:50.411Z
- 受保护已完成 10,000+ 汉字核心页数：**7**
- 正文回归数量：**0**

| 规范 URL | 页面层级 | 容器选择器 | 升级前汉字 | 当前有效汉字 | 重复段落 | 章节数 | 保护状态 |
|---|---|---|---:|---:|---:|---:|---|
| `/recommend/` | pillar-hub | `div[data-pillar-body]` | 10932 | **10932** | 0 | 13 | PASS |
| `/pricing/` | pillar-hub | `div[data-pillar-body]` | 10716 | **10716** | 0 | 13 | PASS |
| `/brands/` | pillar-hub | `div[data-pillar-body]` | 10289 | **10289** | 0 | 17 | PASS |
| `/reviews/guangsuyun-deep-review/` | secondary-hub | `div[data-topic-content]` | 10022 | **10022** | 0 | 15 | PASS |
| `/guides/beginner-buying-guide/` | secondary-hub | `div[data-topic-content]` | 10156 | **10156** | 0 | 14 | PASS |
| `/compare/gsy-vs-muguang/` | third-level | `div[data-content-body]` | 10711 | **10711** | 0 | 12 | PASS |
| `/reviews/gsy-99-vs-147/` | third-level | `div[data-content-body]` | 11881 | **11881** | 0 | 12 | PASS |

## 历史待补写队列归属说明（不混入本轮内链失败）
- 待补写一级专题：**7** 个（由一级专题 V5.0 队列承接）
- 待补写二级专题/客户端指南：**12** 个（由二级专题 V5.0 队列承接）
- 待补写三级长尾选题：**12** 篇（仅在 `reports/third-level-upgrade-progress.json` 登记为 `planned`，未生成空白页）
