# Global Frontier AI Progress & AGI Maturity Research Report (Late-2026 Baseline)

> **Observation Baseline**: 2026-12-12  
> **Target Definition (Day 0 Anchor)**: Economic & Scientific General Intelligence ("Remote All-Round Knowledge Worker + Autonomous AI R&D Loop", excluding physical humanoid embodiment)  
> **Baseline Consensus Countdown (P50)**: **1,059 Days** (Projected arrival: **2029-11-05**)  
> **Scenario Range**: Fastest Plausible Lower Bound (P15) **585 Days** (2028-07-19) | Conservative Upper Bound (P80) **1,974 Days** (2032-05-08)  
> **Composite Maturity Score**: **68.3 / 91.7** (74.5% weighted readiness; Current Critical-Path Bottlenecks: **Alignment & Safety Gating 3.67 yrs**, **Continual Learning & Memory 3.48 yrs**, **Compute & Grid Power Supply 3.17 yrs**)

---

## 1. Executive Summary & Core Findings

As of December 2026, global frontier AI development is undergoing its most consequential structural pivot since the introduction of the Transformer: **static cognitive and single-shot reasoning benchmarks are nearing saturation, while the true binding constraints on Economic & Scientific AGI have shifted from "raw model intelligence" to four systemic bottlenecks—continual online learning, long-horizon reliability, gigawatt-scale grid power, and ASL-4 safety verification.**

Drawing on late-2026 flagship releases across 11 leading US and Chinese AI laboratories, public benchmark leaderboards, and empirical scaling studies, this report establishes an auditable **8-Dimension AGI Critical-Path Model** calibrated against Metaculus, METR, and frontier lab leadership forecasts:

1. **Baseline Countdown Stands at 1,059 Days (~2.90 Years, Targeting November 2029)**: Our internal 8-dimension critical-path model yields 1,128 days (3.09 years), while external calibration anchors (Metaculus Q3479 / Q5121, METR time-horizon extrapolation, and lab leader consensus) average 899 days (2.46 years). Blending them at 70% / 30% produces a P50 consensus of 1,059 days. Should continual learning and autonomous AI R&D see a paradigm breakthrough in 2027, the fastest plausible path (P15) compresses to **585 days (July 2028)**. Conversely, grid interconnection delays and stricter ASL-4 verification push the conservative bound (P80) to **1,974 days (May 2032)**.
2. **Cognitive & Software Ceilings Repeatedly Breached**: ARC-AGI-2 (95.8%), FrontierMath Tier 4 (near saturation), and SWE-bench Verified (96.2%) have approached upper limits. Meanwhile, METR's 50% autonomous task time horizon has surged past the legacy 16-hour evaluation ceiling to **~39–40 human-equivalent hours** by late 2026.
3. **Bipolar US–China Equilibrium**: Five US frontier labs (OpenAI, Anthropic, Google DeepMind, xAI, Meta) retain a narrow lead in abstract fluid reasoning, GUI computer use, and formal safety gating. Six Chinese frontrunners (DeepSeek, Alibaba Qwen, ByteDance Seed, Zhipu GLM, Moonshot Kimi, MiniMax) have compressed the gap to 3–6 months—and achieved parity in cost efficiency, cross-disciplinary HLE (~70%), and native audio-video world generation—via universal 1M-token contexts, 2T–3T sparse MoE models, and architectural innovations (CSA, mHC, Loop Transformer, MSA2).
4. **The "Barrel Staves" Dictating the Final Three Years**: Frontier models remain trapped in a "static weights + external retrieval" paradigm without catastrophic-forgetting-free continual learning. At the same time, infrastructure constraints have flipped from GPU silicon shortages to **24–36 month gigawatt grid interconnection queues**, alongside ASL-4 autonomous R&D auditing requirements.

---

## 2. Operational Definition & Countdown Methodology

### 2.1 Anchoring Day 0 on Economic & Scientific AGI

Forecasting timelines diverge sharply because definitions vary. If AGI merely means passing a static suite of cognitive exams, arrival could be roughly a year away; if it requires universal physical robotics and full societal restructuring, it stretches beyond 7–10 years.

This observatory anchors **Day 0** on a clear operational milestone—**Digital Economic & Scientific General Intelligence**:
- **Economic Capability**: Operating as an independent remote knowledge worker across software engineering, scientific analysis, finance, legal review, and product workflows over multi-week projects with minimal human oversight and production-grade reliability.
- **Scientific & Recursive R&D Capability**: Independently designing experiments, writing and debugging complex ML systems, diagnosing subtle hypotheses flaws, and compressing R&D iteration cycles.
- **Scope Exclusion**: General-purpose humanoid robotics in unstructured physical environments is treated as a subsequent Physical AGI phase.

### 2.2 Mathematical Formula: Bottleneck Critical-Path + External Calibration

To prevent simple weighted averages from masking fatal weaknesses (e.g., 99% math performance cannot compensate for 48% continual learning or missing grid power) while keeping projected arrival dates strictly invariant as calendar time passes, the engine combines a **translation-equivariant weighted SoftMax (Log-Sum-Exp, $\beta = 0.8\text{ yr}^{-1}$) with a hard-bottleneck anchor**:

1. **Per-Condition Remaining Years**: For each dimension $i \in \{1..8\}$ with assessed score $s_i \in [0,100]$ on date `assessedAt`, threshold $\tau_i$, elapsed years $e_i$ since assessment, and scenario velocity $v_i^{(k)}$ ($k \in \{\text{fast}, \text{base}, \text{slow}\}$):
   $$T_i^{(k)} = \max\left(0,\ \frac{\tau_i - s_i}{v_i^{(k)}} - e_i\right)$$
2. **Internal 8-Dimension Critical Path**: With normalized weights $\tilde{w}_i$, compute the translation-equivariant bottleneck mean $\text{SoftMax}_\beta^{(k)} = \frac{1}{\beta}\ln\left(\sum_i \tilde{w}_i e^{\beta T_i^{(k)}}\right)$ and slowest hard bottleneck $T_{\max}^{(k)} = \max_i T_i^{(k)}$:
   $$T_{\text{internal}}^{(k)} = 0.65 \cdot \text{SoftMax}_\beta^{(k)} + 0.35 \cdot T_{\max}^{(k)}$$
3. **External Calibration Anchor**: Weighted combination of Metaculus Weakly General AI (Q3479, 20%), Metaculus General AI (Q5121, 35%), METR horizon extrapolation (25%), and frontier lab leader consensus (20%).
4. **Final Blended Countdown**: **70% Internal Critical-Path Model + 30% External Calibration**, yielding P50 (baseline), P15 (fastest plausible), and P80 (conservative), with live interactive weight-sensitivity sliders on the website.

---

## 3. Assessment of the 8 AGI Maturity Conditions

| # | Maturity Dimension | Category | Score / Target | Weight | Status | Baseline Remaining | Key Progress & Remaining Friction |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: | :--- |
| 1 | **Deep Reasoning & Scientific Generalization** | Cognitive | 86 / 95 | 15% | Near Saturation | 1.38 yrs | ARC-AGI-2 95.8%, FrontierMath T4 maxed; gap remains in original hypotheses & unassisted HLE |
| 2 | **Long-Horizon Autonomous Agents** | Cognitive | 79 / 95 | 16% | Rapid Breakout | 1.68 yrs | METR 50% horizon ~40h, SWE-bench 96.2%; 80% high-reliability multi-week projects lag |
| 3 | **Multimodal & Universal Computer Use** | Systems | 76 / 92 | 11% | Rapid Breakout | 1.78 yrs | OSWorld 2.1 partial 81.8%; strict end-to-end multi-app completion sits near ~44% |
| 4 | **Autonomous AI R&D Loop** | Cognitive | 64 / 92 | 14% | Rapid Breakout | 2.80 yrs | 2–4x engineering speedup internally; open-ended research taste & evaluation design lag |
| 5 | **Low Hallucination & Production Reliability** | Systems | 66 / 92 | 14% | Key Bottleneck | 3.06 yrs | Single-turn errors fell sharply; multi-step error compounding & overclaiming block autonomy |
| 6 | **Compute, Power & Inference Cost Supply** | Infra/Safety | 62 / 88 | 9% | Systemic Constraint | 3.17 yrs | Sparse MoE cuts token cost; gigawatt data centers face 24–36 month grid queues |
| 7 | **Continual Learning & Long-Term Memory** | Systems | 48 / 88 | 13% | Key Bottleneck | 3.48 yrs | 1M–10M contexts standard; online weight updates without catastrophic forgetting unsolved |
| 8 | **Controllable Alignment & Safety Gating** | Infra/Safety | 55 / 88 | 8% | Systemic Constraint | 3.67 yrs | Tiered deployment (Mythos 5.2 / Astra); ASL-4 drift auditing stretches release timelines |

### 3.1 Dimensions Approaching Completion

- **Post-Saturation Static Reasoning**: GPT-6.2 Astra reached **95.8%** on ARC-AGI-2, closely followed by Gemini 4 Carbon and Claude Fable 5.2 (93.8%–94.2%), while FrontierMath Tier 4 has effectively hit its ceiling. Evaluations are migrating to ARC-AGI-3 and Humanity's Last Exam (74.2% retrieval-augmented by Claude Fable 5.2; ~70% by Kimi K3.1 Pro).
- **Exponential Agent Time Horizons**: SWE-bench Verified has reached **96.2%** (GPT-5.6 Sol; Claude 5 series at 95%–96%). More importantly, METR's 50% task horizon broke the 16-hour legacy cap in early 2026 and reached **~39–40 hours** by late 2026. Yet bridging 50% median performance to 80%–95% enterprise-grade reliability remains a major engineering hurdle.

### 3.2 The Four Bottlenecks Locking the Critical Path

1. **Algorithmic Bottleneck — Continual Learning (48 / 88, ~3.48 yrs)**: Even 1M–10M context windows represent expanded working memory, not internalized skill acquisition. Under gigawatt power caps, repeated full retraining is unsustainable; safe online weight adaptation without catastrophic forgetting is the #1 algorithmic gate.
2. **Deployment Bottleneck — Compounding Error & Research Judgment (66 / 92, ~3.06 yrs)**: Without automated test suites, models still suffer from overclaiming and silent drift across 50-step workflows. METR's late-2026 updates highlight a persistent "research-judgment gap" in framing open-ended scientific questions.
3. **Physical Bottleneck — Grid Power Over Silicon (62 / 88, ~3.17 yrs)**: While sparse attention and MoE slashed per-token cost, agentic reasoning consumes orders of magnitude more tokens per task. Substation upgrades and grid interconnections require **24–36 months**, driving behind-the-meter nuclear, SMR, and battery deals.
4. **Governance Bottleneck — ASL-4 Safety Verification (55 / 88, ~3.67 yrs)**: As systems approach autonomous AI R&D and high-consequence bio/cyber thresholds, tiered gating (such as Claude Mythos 5.2 and GPT-6.2 Astra safeguards) and chain-of-thought monitorability audits add mandatory verification lead time.

---

## 4. Global Frontier AI Lab Landscape (US & China Top 11)

### 4.1 US Tier-1 Laboratories
- **OpenAI (`GPT-6.2 Astra` / `Sol` / `GPT-5.6 Sol`)**: Leads ARC-AGI-2 (95.8%), SWE-bench Verified (96.2%), and METR 50% (~40h), driving toward automated AI researchers via adaptive reasoning and 1M-context Codex workflows.
- **Anthropic (`Claude Fable 5.2` / `Mythos 5.2` / `Opus 5.5`)**: Splits apex capabilities between enterprise Fable 5.2 and security-hardened Mythos 5.2; leads FrontierMath Tier 4, HLE (74.2%), and OSWorld 2.1 (81.8% partial), anchored by strict ASL-4 alignment policies.
- **Google DeepMind (`Gemini 4 Carbon` / `Argon` / `Neon` / `Hydrogen`)**: Leverages full-stack TPU compute and native omni-modality; Carbon/Argon rival top reasoning (93.8%–94.2% ARC-AGI-2) while Neon targets low-hallucination engineering and science.
- **xAI (`Grok 4.7` / `Grok 4.7 Fast`)**: Pairs massive monolithic training clusters with real-time information synthesis and aggressive speed/pricing tiers.
- **Meta (`Llama 4` / `Muse Wonder` & `Spark`)**: Dual strategy combining open-weight 10M-context Llama 4 with closed/tiered Muse frontier models for agentic coding via Meta Superintelligence Labs.

### 4.2 Chinese Tier-1 Laboratories
- **DeepSeek (`DeepSeek-V4-Pro` / `V4.1-Flash`)**: ~1.6T total / 49B active MoE with Compressed Sparse Attention (CSA) and mHC hyper-connections, setting the global efficiency floor across 1M contexts.
- **Alibaba Qwen (`Qwen4-Max`)**: Released Nov 2026 with 2.4T total / 71B active parameters, native multimodal vision, and 1M context, pairing a closed commercial apex with broad open-weight derivatives.
- **ByteDance Seed (`Seed2.1 Pro` / `Seedance 2.5`)**: Combines enterprise end-to-end coding/planning agents with 30-second native audio-video generation and four-modality reference control.
- **Zhipu AI (`GLM-5.4`)**: Pioneered production **Loop Transformer** architectures—iterating shared layers to match 2T–3T reasoning depth in generalized coding and cybersecurity with 1M lossless context.
- **Moonshot AI (`Kimi K3.1 Pro`)**: 3T-class native vision flagship reaching ~70% on HLE and orchestrating multi-thousand-step agent swarms for coding, finance, and 3D creation.
- **MiniMax (`MiniMax M4`)**: Dec 2026 release scaling to 2.74T total / 66B active sparse MoE using **MSA2 attention** to slash KV-cache memory across 1M contexts under tight compute budgets.

---

## 5. External Forecast Calibration Summary

| Source | Category | Scope Nuance | Early | Median | Late | Calibration Role |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **This Model (8-Dim + Calibrated)** | Composite | Economic & Scientific Digital AGI | 2028-07 | **2029-11** | 2032-05 | 70% Internal Critical Path + 30% External Blend |
| **Metaculus Q3479 (Weakly General)** | Crowd Forecast | Cognitive/coding suite, no robotics | 2027-04 | 2027-10 | 2029-06 | Optimistic anchor (20% weight; 1,789 forecasters synced; curated median unless token set) |
| **Metaculus Q5121 (General AI)** | Crowd Forecast | Adversarial general AI criteria | 2028-09 | 2031-03 | 2036-01 | Stricter anchor (35% weight; 1,931 forecasters synced; curated median unless token set) |
| **METR Horizon Extrapolation** | Empirical | 4–7 mo doubling to 1-mo projects | 2027-11 | 2028-11 | 2030-09 | Fast engineering curve (25% weight) |
| **Frontier Lab Leaders Consensus** | Leadership | Altman / Amodei / Hassabis / Musk | 2027-06 | 2028-09 | 2030-06 | Insider velocity signal (20% weight) |

---

## 6. Automated Update Protocol

Both this report and the web observatory share a single JSON data layer (`data/*.json`) and deterministic engine (`shared/agi-engine.mjs`):
- **Daily Sync**: `npm run update:data` (plus `.github/workflows/update-agi-countdown.yml`) syncs Metaculus live status and recalculates P50/P15/P80 days.
- **Milestone Recalibration**: Run `npm run update:data -- --set-condition continual-learning=56 --note "Breakthrough description"` whenever a critical bottleneck moves.
