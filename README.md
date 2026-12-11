**中文** | [English](./README.en.md)

# AGI 观测站 · 全球大模型进展与通用人工智能倒计时

基于 **8 大 AGI 成熟条件关键路径模型 + 外部权威预测校准** 的研究报告与动态倒计时网站。

**在线观测站**：https://roloria.github.io/agi-horizon-observatory/  
**完整研究报告**：[中文报告](./report/AGI_Progress_Research_Report_2026.md) · [English Report](./report/AGI_Progress_Research_Report_2026_EN.md)

## 核心内容与文件结构

- [`report/AGI_Progress_Research_Report_2026.md`](./report/AGI_Progress_Research_Report_2026.md)：完整中文研究报告（与网站内“深度研究报告”板块单源同步）
- [`shared/agi-engine.mjs`](./shared/agi-engine.mjs)：前后端共享的确定性倒计时测算引擎（平移等变加权 SoftMax $\beta = 0.8$ + 最慢硬短板门控 + 70%/30% 外部预测校准）
- [`data/`](./data/)：结构化 JSON 数据层
  - `conditions.json`：8 大 AGI 成熟条件得分、门槛、推进速率、基准、突破与瓶颈
  - `labs.json`：全球中美双极 11 家一线大模型实验室最新旗舰与架构对比
  - `forecasts.json`：Metaculus Q3479 / Q5121、METR、Epoch AI 与实验室负责人预测对照
  - `changelog.json`：历史倒计时加速/延后变更日志
  - `agi-state.json`：由引擎自动生成的最新倒计时快照
- [`scripts/update-agi-data.mjs`](./scripts/update-agi-data.mjs)：Node.js 一键数据刷新与参数更新 CLI
- [`.github/workflows/update-agi-countdown.yml`](./.github/workflows/update-agi-countdown.yml)：GitHub Actions 每日自动刷新工作流

## 快速开始

```bash
npm install
npm run dev
```

构建生产静态站点（输出至 `dist/`，可直接部署至 GitHub Pages、Vercel、Cloudflare Pages 或腾讯云开发静态托管）：

```bash
npm run build
```

## 动态更新数据与倒计时

1. **例行同步 Metaculus 公开状态并按今日重算倒计时**：
   ```bash
   npm run update:data
   ```
   > 若设置环境变量 `METACULUS_API_TOKEN`（或在 GitHub 仓库 Secrets 中配置），脚本将进一步自动拉取 Metaculus Q3479 与 Q5121 的最新社区中位数及置信区间。

2. **当某项 AGI 成熟条件出现重大突破时一键调分并记录 Changelog**：
   ```bash
   npm run update:data -- --set-condition continual-learning=56 --note "生产级低遗忘在线学习架构发布"
   ```

3. **预演模式（不写文件，仅查看重算结果）**：
   ```bash
   npm run update:dry -- --set-condition alignment-governance=64
   ```
