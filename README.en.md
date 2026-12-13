<div align="center">

[中文](./README.md) | **English**

# AGI Horizon Observatory · Global Frontier AI Progress & AGI Countdown

**An open-source research report and interactive countdown observatory tracking 11 Tier-1 US & Chinese AI labs, 8 critical AGI maturity conditions, and calibrated arrival timelines for Economic & Scientific General Intelligence.**

[![Live Observatory](https://img.shields.io/badge/Live_Observatory-Open_Site-e5a93c?style=for-the-badge)](https://roloria.github.io/agi-horizon-observatory/?lang=en)
[![Chinese Edition](https://img.shields.io/badge/中文版-ZH_View-1d4ed8?style=for-the-badge)](https://roloria.github.io/agi-horizon-observatory/?lang=zh)
[![Daily Sync](https://img.shields.io/github/actions/workflow/status/Roloria/agi-horizon-observatory/update-agi-countdown.yml?label=Daily_Auto_Refresh&style=for-the-badge)](https://github.com/Roloria/agi-horizon-observatory/actions/workflows/update-agi-countdown.yml)
[![Pages Deploy](https://img.shields.io/github/actions/workflow/status/Roloria/agi-horizon-observatory/deploy-pages.yml?label=GitHub_Pages&style=for-the-badge)](https://github.com/Roloria/agi-horizon-observatory/actions/workflows/deploy-pages.yml)

[Live Observatory (EN)](https://roloria.github.io/agi-horizon-observatory/?lang=en) · [中文在线观测站](https://roloria.github.io/agi-horizon-observatory/) · [English Research Report](./report/AGI_Progress_Research_Report_2026_EN.md) · [中文研究报告](./report/AGI_Progress_Research_Report_2026.md) · [Dynamic Update Guide](#4-architecture--automated-daily-updates)

</div>

---

## At a Glance: What Is This Project?

> **Observation Baseline**: `2026-12-12` | **Day 0 Anchor**: Economic & Scientific General Intelligence ("Remote All-Round Knowledge Worker + Autonomous AI R&D Loop", excluding physical humanoid robotics)

Predictions on when AGI will arrive range from "next year" to "decades away" depending on which benchmarks or bottlenecks a forecaster prioritizes. **AGI Horizon Observatory** turns that debate into a transparent, auditable, daily-updating engineering model:

- **Baseline Consensus Countdown (P50)**: **`1,059 Days`** (Projected arrival: **`2029-11-05`**)
- **Scenario Range**: Fastest Plausible Lower Bound (P15) **`585 Days`** (`2028-07-19`) | Conservative Upper Bound (P80) **`1,974 Days`** (`2032-05-08`)
- **8-Dimension Composite Readiness**: **`68.3 / 91.7`** (`74.5%` weighted progress)
- **Top 3 Critical-Path Bottlenecks**:
  1. **Controllable Alignment, Monitorability & Safety Gating** (`55 / 88`, **`3.67 yrs`** remaining)
  2. **Continual Learning, Online Adaptation & Long-Term Memory** (`48 / 88`, **`3.48 yrs`** remaining)
  3. **Compute, Grid Power & Inference Cost Supply** (`62 / 88`, **`3.17 yrs`** remaining)

---

## 1. Key Observatory Features

| Module | What It Provides |
| :--- | :--- |
| **Live AGI Countdown Dashboard** | Displays P50 baseline days remaining, P15/P80 scenario bounds, 70% internal vs. 30% external split, and a target-shift **Changelog** distinguishing live snapshots from historical backcasts. |
| **Metaculus-Style Historical Trajectory (2020–2026)** | Dual Y-axis view (**Predicted Arrival Year** vs. **Years Remaining**) with a **Present-Day Diagonal (`y = x`)** arrival line. Scrub across `GPT-3 → ChatGPT → GPT-4 → o1 → DeepSeek-R1 → GPT-6 / Claude 5` via mouse, touch, or arrow keys. |
| **8 AGI Maturity Conditions & Sensitivity Sliders** | Ranks dimensions by remaining horizon to expose the slowest barrel staves. Toggle presets (*Default / Capability-Weighted / Power & Safety-Weighted*) or drag sliders to recompute `X` days live. |
| **Global Top-11 Frontier AI Labs Matrix** | Tracks 5 US and 6 Chinese Tier-1 laboratories across flagship releases, sparse architectures, context windows, and benchmark records with region/open-weight filters and expandable technical dossiers. |
| **External Forecast Calibration Panel** | Benchmarks our model side-by-side against **Metaculus Q5121 & Q3479**, **METR time-horizon extrapolation**, **Epoch AI compute trends**, and **Altman / Amodei / Hassabis / Musk** timelines. |
| **Live External Signals + Weekly Review PR** | Syncs OpenAI / DeepMind / METR RSS, HuggingFace Hub, Epoch AI CSV & SWE-bench JSON daily; runs weekly flagship-release detection and opens a GitHub Review PR automatically every Monday. |
| **Dual Themes, Bilingual UI & Report Reader** | Ships with **Precision Observatory Dark** (default charcoal + amber gold) and **Pure Swiss Light** (white + royal cobalt), instant `中文 | EN` switching, collapsible sidebar navigation with scroll-spy, and single-source Markdown report rendering. |

---

## 2. 8 Maturity Conditions & Global Frontier Labs Snapshot

### 2.1 Assessment of the 8 AGI Maturity Conditions (Dec 2026 Baseline)

| Dimension | Category | Score / Target | Base Horizon | Headline Benchmarks & Remaining Friction |
| :--- | :--- | :---: | :---: | :--- |
| **Deep Reasoning & Scientific Generalization** | Cognitive | `86 / 95` | `1.38 yrs` | ARC-AGI-2 `95.8%`, FrontierMath T4 near ceiling; gaps remain in original hypotheses & unassisted HLE |
| **Long-Horizon Autonomous Agents** | Cognitive | `79 / 95` | `1.68 yrs` | METR 50% horizon `~40h`, SWE-bench `96.2%`; 80%-reliable multi-week autonomy lags |
| **Multimodal & Universal Computer Use** | Systems | `76 / 92` | `1.78 yrs` | OSWorld 2.1 partial `81.8%`; strict multi-app end-to-end pass sits near `~44%` |
| **Autonomous AI R&D Loop** | Cognitive | `64 / 92` | `2.80 yrs` | `2x–4x` internal ML engineering speedup; open-ended research taste & eval design lag |
| **Low Hallucination & Production Reliability** | Systems | `66 / 92` | `3.06 yrs` | Single-turn errors dropped sharply; multi-step error compounding & overclaiming block autonomy |
| **Compute, Grid Power & Inference Supply** | Infra & Safety | `62 / 88` | `3.17 yrs` | Sparse MoE slashes token cost; gigawatt campuses face `24–36 month` grid queues |
| **Continual Learning & Long-Term Memory** | Systems | `48 / 88` | `3.48 yrs` | `1M–10M` context windows standard; online weight updates without catastrophic forgetting unsolved |
| **Controllable Alignment & Safety Gating** | Infra & Safety | `55 / 88` | `3.67 yrs` | Tiered access deployed; ASL-4 anti-drift auditing stretches rollout lead times |

### 2.2 Global Frontier AI Labs Tracked (US & China Top 11)

- **US Tier-1**: **OpenAI** (`GPT-6.2 Astra` / `Sol`), **Anthropic** (`Claude Fable 5.2` / `Mythos 5.2` / `Opus 5.5`), **Google DeepMind** (`Gemini 4 Carbon` / `Argon` / `Neon`), **xAI** (`Grok 4.7`), **Meta** (`Llama 4` 10M context / `Muse Wonder`)
- **China Tier-1**: **DeepSeek** (`DeepSeek-V4-Pro` / `V4.1-Flash`), **Alibaba Qwen** (`Qwen4-Max`), **ByteDance Seed** (`Seed2.1 Pro` / `Seedance 2.5`), **Zhipu AI** (`GLM-5.4` Loop Transformer), **Moonshot AI** (`Kimi K3.1 Pro`), **MiniMax** (`MiniMax M4` MSA2 attention)

---

## 3. Methodology: Translation-Equivariant Critical-Path Engine

To avoid simple weighted averages masking fatal bottlenecks while guaranteeing zero calendar drift, [`shared/agi-engine.mjs`](./shared/agi-engine.mjs) uses a **translation-equivariant weighted SoftMax (Log-Sum-Exp) anchored by the slowest hard bottleneck**:

1. **Per-Condition Remaining Years**: Given assessed score $s_i$ on `assessedAt`, threshold $\tau_i$, elapsed years $e_i$ since assessment, and scenario velocity $v_i^{(k)}$:
   $$T_i^{(k)} = \max\left(0,\ \frac{\tau_i - s_i}{v_i^{(k)}} - e_i\right)$$
2. **Internal Critical Path**: Combine weighted $\text{SoftMax}_\beta$ ($\beta = 0.8\text{ yr}^{-1}$) with the slowest hard bottleneck $T_{\max}^{(k)}$ (`65% / 35%`):
   $$T_{\text{internal}}^{(k)} = 0.65 \cdot \frac{1}{\beta}\ln\left(\sum_i \tilde{w}_i e^{\beta T_i^{(k)}}\right) + 0.35 \cdot \max_i T_i^{(k)}$$
3. **External Calibration Blend**: **`70% Internal 8-Dimension Critical Path + 30% External Anchors`** (Metaculus Q5121 `35%`, METR extrapolation `25%`, Metaculus Q3479 `20%`, Lab Leaders Consensus `20%`).

---

## 4. Architecture & Automated Daily Updates

Zero database required—everything runs from versioned JSON files and GitHub Actions:

```text
agi-horizon-observatory/
├── data/
│   ├── conditions.json        # 8 AGI maturity conditions, scores, thresholds & velocities
│   ├── labs.json              # 11 US & Chinese Tier-1 AI lab profiles
│   ├── forecasts.json         # Metaculus / METR / Epoch AI / Lab leader anchors
│   ├── forecast-history.json  # 2020–2026 trajectory series (auto-maintained by CLI)
│   ├── live-signals.json      # Daily synced RSS, HuggingFace, Epoch & SWE-bench feeds
│   ├── weekly-digest.json     # Weekly signal diff & AI review digest
│   ├── changelog.json         # Target-date shift history (targetP50 deltas)
│   └── agi-state.json         # Generated deterministic countdown snapshot
├── report/
│   ├── AGI_Progress_Research_Report_2026_EN.md  # Full English Research Report
│   └── AGI_Progress_Research_Report_2026.md     # Full Chinese Research Report
├── shared/agi-engine.mjs      # Shared math engine for React UI & Node.js CLI
├── scripts/
│   ├── collect-live-signals.mjs # Fetches OpenAI/DeepMind/METR RSS + HF + Epoch + SWE-bench
│   ├── update-agi-data.mjs      # Syncs Metaculus + signals & recomputes countdown
│   └── weekly-ai-review.mjs     # Weekly flagship detector & optional LLM PR proposer
├── src/                       # React + TypeScript + Tailwind frontend
└── .github/workflows/         # Daily cron, weekly review PR & GitHub Pages deploy
```

### Quick Start & CLI Commands

```bash
# 1. Install and run locally
npm install
npm run dev

# 2. Sync Metaculus + live RSS/HF/Epoch/SWE-bench feeds and recompute countdown
npm run update:data

# 3. Fetch external intelligence feeds only (updates data/live-signals.json)
npm run scan:signals

# 4. Preview weekly review digest (set LLM_API_KEY for AI-proposed score diffs)
npm run weekly:review -- --dry-run

# 5. Re-score a maturity dimension on a major breakthrough and log to Changelog
npm run update:data -- --set-condition continual-learning=56 --event "Online Continual Learning Breakthrough" --note "Zero-forgetting weight adaptation demonstrated at 1M context"

# 6. Dry-run simulation (preview output without modifying files)
npm run update:dry -- --set-condition alignment-governance=64

# 7. Build static site (outputs to dist/ for GitHub Pages / Vercel / Cloudflare)
npm run build
```

> **Optional Automation Secrets**:
> - `METACULUS_API_TOKEN` (GitHub Secrets): Enables pulling live community median dates and confidence intervals from Metaculus Q3479 & Q5121 daily.
> - `OPENAI_API_KEY` or `LLM_API_KEY` (plus optional `LLM_BASE_URL` / `LLM_MODEL` Variables): Enables [weekly-ai-pr.yml](./.github/workflows/weekly-ai-pr.yml) to propose bounded, source-cited updates to `conditions.json` and `labs.json` in its weekly Pull Request (without a key, deterministic release detection still opens a clean review PR).

---

## 5. FAQ

- **Why does the baseline land in late 2029 instead of 2027 or 2035?**  
  Static reasoning and software benchmarks (ARC-AGI-2, SWE-bench) are indeed nearing saturation, but deploying a reliable "remote all-round knowledge worker + autonomous R&D scientist" still depends on three slow variables: **catastrophic-forgetting-free continual learning**, **24–36 month gigawatt grid interconnection queues**, and **ASL-4 autonomous R&D safety auditing**.
- **Why does the countdown tick down 1 day per day while the projected arrival date stays fixed?**  
  The SoftMax engine is strictly **translation-equivariant**: between re-scorings, conditions advance at their baseline annual velocities, so `P50` ticks down 1:1 with calendar days without artificial date drift. The Changelog records shifts only when re-scoring or external forecasts move the projected arrival date (`targetP50`).
- **Can I fork this observatory with my own weights or benchmarks?**  
  Yes—edit `data/conditions.json` or `data/forecasts.json`, enable GitHub Pages (Actions source), and your fork will automatically recalculate and redeploy daily.
