# 告警优化（Alert Optimize）— 模块说明

> **注意：产品已升级定位。**  
> 完整设计请复制／阅读平台总纲：  
> **[`perp-risk-data-automation-design.md`](./perp-risk-data-automation-design.md)**  
> 《永续合约风控团队 · 数据分析自动化工具》

---

## 本文件的角色

- **告警优化不是整个产品**，而是平台中的**表格数据分析工作站**之一。  
- 并列能力包括：排查（Investigate）、行情条件、Skills／知识库、告警与报告看板、Lark 会话与定时早报／OSC／周报等。  
- 模块能力摘要、预设问题、报告模板、验收脚本：见总纲 **第 7 章**。  
- 实现锚点：`src/lib/alertOptimize.ts`、`src/pages/AlertOptimizePage.tsx`。

---

## 一句话

给永续合约风控团队用的数据分析自动化工具里，**告警优化／通用分析**负责：自由摄入 CSV／API → 画像 → 检索（可跳过）→ 接地问答与预设模板 → 导出报告；它是可实现功能之一，不是产品总名称。
