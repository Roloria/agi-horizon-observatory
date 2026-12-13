<div align="center">

**中文** | [English](./README.en.md)

# AGI 观测站 · 全球大模型前沿进展与通用人工智能倒计时

**追踪中美 11 家一线 AI 实验室最新突破、量化评估 AGI 达成的 8 大成熟条件，并按日自动推演「距离经济与科研级 AGI 还需 X 天」的开源研究报告与交互式观测站。**

[![Live Observatory](https://img.shields.io/badge/Live_Observatory-访问在线观测站-e5a93c?style=for-the-badge)](https://roloria.github.io/agi-horizon-observatory/)
[![English Site](https://img.shields.io/badge/English_Edition-EN_View-1d4ed8?style=for-the-badge)](https://roloria.github.io/agi-horizon-observatory/?lang=en)
[![Daily Sync](https://img.shields.io/github/actions/workflow/status/Roloria/agi-horizon-observatory/update-agi-countdown.yml?label=Daily_Auto_Refresh&style=for-the-badge)](https://github.com/Roloria/agi-horizon-observatory/actions/workflows/update-agi-countdown.yml)
[![Pages Deploy](https://img.shields.io/github/actions/workflow/status/Roloria/agi-horizon-observatory/deploy-pages.yml?label=GitHub_Pages&style=for-the-badge)](https://github.com/Roloria/agi-horizon-observatory/actions/workflows/deploy-pages.yml)

[在线网站（中文）](https://roloria.github.io/agi-horizon-observatory/) · [Live Site (EN)](https://roloria.github.io/agi-horizon-observatory/?lang=en) · [完整中文研究报告](./report/AGI_Progress_Research_Report_2026.md) · [English Research Report](./report/AGI_Progress_Research_Report_2026_EN.md) · [数据更新方法](#四如何动态更新数据与自定义调分)

</div>

---

## 一眼看懂：这个项目解决什么问题？

> **观测基准日**：`2026-12-12` ｜ **0 天锚点口径**：经济与科研通用智能（“远程全能知识工作者 + 自主 AI 研发闭环”，不含物理人形具身）

围绕 **“AGI 还有多久到来”**，行业往往各执一词：有人用静态刷榜宣布“已经实现”，有人则认为还需几十年。本项目把宏观问题拆解为 **可验证、可复算、可逐日更新的工程观测体系**：

- **基准综合预测（P50）**：**`1,059 天`**（预计抵达 **`2029-11-05`**）
- **情景不确定区间**：最快加速路径下限（P15） **`585 天`**（`2028-07-19`） ｜ 保守上限（P80） **`1,974 天`**（`2032-05-08`）
- **8 维加权成熟度**：**`68.3 / 91.7`**（综合达标率 `74.5%`）
- **当前三大“木桶短板”**：
  1. **可控对齐、可观测性与安全部署验证**（`55 / 88`，基准剩余 **`3.67 年`**）
  2. **持续学习、在线适应与长期记忆**（`48 / 88`，基准剩余 **`3.48 年`**）
  3. **算力、电力与推理成本基础设施供给**（`62 / 88`，基准剩余 **`3.17 年`**）

---

## 一、网站核心功能与特色亮点

| 模块 | 核心能力说明 |
| :--- | :--- |
| **1. 实时 AGI 倒计时仪表盘** | 展示 P50 基准倒计时、P15/P80 情景上下限、70% 内部模型 vs 30% 外部预测拆解，以及历次预测抵达日变动归因日志（Changelog，区分实测快照与回溯估算）。 |
| **2. Metaculus 风格历史预测轨迹图（2020–2026）** | 复刻 Metaculus 经典双视角（**预计抵达年份** vs **当时剩余年数**），内嵌 **`现实时间线 (y = x)`** 交点参考线，支持鼠标/触屏/键盘方向键回溯 `GPT-3 → ChatGPT → GPT-4 → o1 → DeepSeek-R1 → GPT-6 / Claude 5` 全历史拐点。 |
| **3. 8 大 AGI 成熟条件关键路径与敏感度调节** | 按剩余年数排序高亮最慢“木桶短板”；支持一键切换「默认研究权重 / 偏重纯模型能力 / 偏重电力与安全门控」，或拖动 8 项滑块实时重算 `X` 天。 |
| **4. 全球中美 11 家大模型实验室矩阵** | 覆盖美国五强与中国六强旗舰型号、参数/稀疏架构、上下文窗口、公开基准与 AGI 立场；支持按阵营与开源策略筛选、行内展开深度档案。 |
| **5. 外部权威预测校准面板** | 并排比对 **Metaculus Q5121 / Q3479**、**METR 任务时长指数外推**、**Epoch AI 算力趋势** 与 **Altman / Amodei / Hassabis / Musk** 公开时间线。 |
| **6. 自动情报流 + 每周审核 PR** | 每日自动拉取 OpenAI / DeepMind / METR RSS、HuggingFace 开源榜与 Epoch AI 模型库渲染到站内；每周一自动检测新旗舰（如 `GPT-6.3 Astra`）并生成 GitHub Review PR。 |
| **7. 双主题 + 双语 + 单源同步研究报告** | 默认**精密天文台暗色**（深炭黑 × 琥珀金），支持一键切换**纯净瑞士白日间**（纯白 × 皇家钴蓝）、`中文 | EN` 全站实时切换，并配可折叠左侧导航栏与移动端抽屉菜单；站内阅读器直接渲染仓库 Markdown 报告并支持一键下载。 |

---

## 二、AGI 成熟条件评分总览与全球大模型进展快照

### 2.1 AGI 成功的 8 大成熟条件评估（2026 年 12 月基准）

| 维度 | 类别 | 当前分 / 门槛 | 基准剩余年数 | 关键公开基准与核心卡点 |
| :--- | :--- | :---: | :---: | :--- |
| **深度推理与前沿数学/科学泛化** | 核心认知 | `86 / 95` | `1.38 年` | ARC-AGI-2 `95.8%`、FrontierMath T4 触顶；缺口在原创科学猜想与无外挂 HLE |
| **长程自主 Agent 与任务时长跨越** | 核心认知 | `79 / 95` | `1.68 年` | METR 50% 时长约 `40h`、SWE-bench `96.2%`；80% 高可靠多周项目仍滞后 |
| **多模态理解与通用计算机操作** | 系统工程 | `76 / 92` | `1.78 年` | OSWorld 2.1 部分分 `81.8%`；复杂跨应用严格端到端成功率约 `44%` |
| **AI 自主研发闭环（Autonomous AI R&D）** | 核心认知 | `64 / 92` | `2.80 年` | 内部工程提速 `2–4x`；开放研究品位与评测设计存在“研究判断鸿沟” |
| **极低幻觉与生产级可靠性** | 系统工程 | `66 / 92` | `3.06 年` | 单轮编造率大幅降低；长程级联错误放大与“过度自信”仍阻滞无人托管 |
| **算力、电力与推理成本供给** | 算力安全 | `62 / 88` | `3.17 年` | 稀疏架构显著降本；吉瓦级数据中心面临 `24–36 个月`物理电网并网瓶颈 |
| **持续学习、在线适应与长期记忆** | 系统工程 | `48 / 88` | `3.48 年` | `1M–10M` 上下文普及；大规模无灾难性遗忘的在线权重更新仍未攻克 |
| **可控对齐、可观测性与安全门控** | 算力安全 | `55 / 88` | `3.67 年` | 分级托管落地；ASL-4 自主研发防目标漂移审计拉长部署周期 |

### 2.2 追踪的全球 11 家一线 AI 实验室（中美双极）

- **美国第一梯队**：**OpenAI**（`GPT-6.2 Astra` / `Sol`）、**Anthropic**（`Claude Fable 5.2` / `Mythos 5.2` / `Opus 5.5`）、**Google DeepMind**（`Gemini 4 Carbon` / `Argon` / `Neon`）、**xAI**（`Grok 4.7`）、**Meta**（`Llama 4` 10M 上下文 / `Muse Wonder`）
- **中国第一梯队**：**DeepSeek**（`DeepSeek-V4-Pro` / `V4.1-Flash`）、**阿里通义**（`Qwen4-Max`）、**字节跳动 Seed**（`Seed2.1 Pro` / `Seedance 2.5`）、**智谱 AI**（`GLM-5.4` Loop Transformer）、**月之暗面**（`Kimi K3.1 Pro`）、**MiniMax**（`MiniMax M4` MSA2 注意力）

---

## 三、测算方法论：为什么不会“越过越远”？

为避免“数学 99 分掩盖持续学习 48 分或电网缺电”的均值幻觉，同时保证自然日流逝时不产生预计抵达日漂移，[shared/agi-engine.mjs](./shared/agi-engine.mjs) 采用 **平移等变加权 SoftMax（Log-Sum-Exp）叠加最慢硬短板门控**：

1. **单维剩余年数（含已流逝时间扣除）**：对第 $i$ 项条件，给定评估日 `assessedAt` 的得分 $s_i$、达标阈值 $\tau_i$、自评估日起已流逝年数 $e_i$ 与情景年推进速率 $v_i^{(k)}$：
   $$T_i^{(k)} = \max\left(0,\ \frac{\tau_i - s_i}{v_i^{(k)}} - e_i\right)$$
2. **内部关键路径聚合**：使用平移等变加权 $\text{SoftMax}_\beta$（$\beta = 0.8\text{ 年}^{-1}$）放大短板权重，再与最慢硬瓶颈 $T_{\max}^{(k)}$ 按 `65% / 35%` 合成内部模型剩余年数：
   $$T_{\text{internal}}^{(k)} = 0.65 \cdot \frac{1}{\beta}\ln\left(\sum_i \tilde{w}_i e^{\beta T_i^{(k)}}\right) + 0.35 \cdot \max_i T_i^{(k)}$$
3. **外部校准融合**：按 **`70% 自建 8 维关键路径 + 30% 外部权威校准`**（Metaculus Q5121 `35%`、METR 外推 `25%`、Metaculus Q3479 `20%`、实验室领袖共识 `20%`）合成最终 P50 / P15 / P80 倒计时。

---

## 四、如何动态更新数据与自定义调分

本项目采用 **零数据库 · JSON 驱动 + GitHub Actions 自动刷新** 架构，前后端共享同一测算引擎：

```text
agi-horizon-observatory/
├── data/
│   ├── conditions.json        # 8 大 AGI 成熟条件评分、阈值、速率与核心瓶颈
│   ├── labs.json              # 全球 11 家大模型实验室旗舰与基准数据
│   ├── forecasts.json         # Metaculus / METR / Epoch AI / 领袖预测锚点
│   ├── forecast-history.json  # 2020–2026 历史预测轨迹点（脚本自动追加/滚动）
│   ├── live-signals.json      # 每日自动抓取的官方 RSS / HF / Epoch / SWE-bench 信号
│   ├── weekly-digest.json     # 每周智能对比生成的待审清单与动态摘要
│   ├── changelog.json         # 预测抵达日变动日志（targetP50 净偏移）
│   └── agi-state.json         # 自动生成的最新倒计时快照
├── report/
│   ├── AGI_Progress_Research_Report_2026.md     # 中文完整研究报告
│   └── AGI_Progress_Research_Report_2026_EN.md  # English Research Report
├── shared/agi-engine.mjs      # 前后端共享的确定性 AGI 倒计时测算引擎
├── scripts/
│   ├── collect-live-signals.mjs # 抓取 OpenAI/DeepMind/METR RSS + HF + Epoch + SWE-bench
│   ├── update-agi-data.mjs      # 同步外部信号、Metaculus 并重算倒计时 CLI
│   └── weekly-ai-review.mjs     # 每周新模型检测与可选 LLM 结构化调分 PR 生成器
├── src/                       # React + TypeScript + Tailwind 前端应用
└── .github/workflows/         # 每日刷新、每周智能审核 PR 与 Pages 自动部署
```

### 常用维护命令

```bash
# 1. 本地安装与预览
npm install
npm run dev

# 2. 日常同步 Metaculus + 官方 RSS/HF/Epoch/SWE-bench 信号并重算倒计时
npm run update:data

# 3. 仅抓取外部最新情报流（更新 data/live-signals.json）
npm run scan:signals

# 4. 预览每周智能审核报告（加 LLM_API_KEY 可生成结构化调分建议）
npm run weekly:review -- --dry-run

# 5. 当某项 AGI 成熟条件出现重大突破时，一键调分并写入 Changelog 与历史轨迹
npm run update:data -- --set-condition continual-learning=56 --event "生产级在线持续学习突破" --note "新架构在 1M 上下文下实现无遗忘实时权重更新"

# 6. 预演模式（仅在终端查看重算结果，不改动任何文件）
npm run update:dry -- --set-condition alignment-governance=64

# 7. 构建生产静态站（输出至 dist/，可部署于 GitHub Pages / Vercel / Cloudflare Pages）
npm run build
```

> **自动化密钥配置（可选）**：
> - `METACULUS_API_TOKEN`（GitHub Secrets）：配置后每日自动拉取 Metaculus Q3479 / Q5121 实时社区中位数。
> - `OPENAI_API_KEY` 或 `LLM_API_KEY`（GitHub Secrets，可配 `LLM_BASE_URL` / `LLM_MODEL` 变量）：配置后每周一工作流 [weekly-ai-pr.yml](./.github/workflows/weekly-ai-pr.yml) 将自动基于本周外部信号生成有出处的打分/旗舰更新建议并提交 Pull Request（未配置时仍会自动执行确定性新模型检测并开出审核 PR）。

---

## 五、常见问题（FAQ）

- **为什么预测中位数落在 2029 年末，而不是 2027 年或 2035 年？**  
  单点推理和代码基准（ARC-AGI-2、SWE-bench）确实逼近 2027 年饱和线，但要把 AI 变成可靠的“远程全能知识工作者 + 自主研发科学家”，还必须跨过**无遗忘持续学习**、**24–36 个月吉瓦级电网并网周期**与 **ASL-4 自主研发安全验证**三道慢变量。
- **为什么网站打开后每天倒计时会少 1 天，而抵达日期保持不变？**  
  引擎具备严格的**平移等变性**：在条件尚未重新打分前，默认各维度按设定年速率持续推进，因此 `P50` 剩余天数每天自然递减 1 天，预计抵达日期锁定不变；只有当真实事件促使重新调分或外部预测变动时，Changelog 才会记录抵达日净偏移（`Target Shift`）。
- **可以直接 Fork 本项目定制自己的权重与观点吗？**  
  可以。Fork 后只需修改 `data/conditions.json` 中的评分/推进速率或 `data/forecasts.json` 中的校准权重，开启 GitHub Pages（Workflow 来源）即可拥有专属的动态 AGI 观测站。
