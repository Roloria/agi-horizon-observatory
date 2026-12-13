export type Lang = 'zh' | 'en';

export interface ConditionTranslation {
  name: string;
  shortName: string;
  category: string;
  status: string;
  summary: string;
  keyBenchmarks: Array<{
    name: string;
    currentBest: string;
    leader: string;
    agiTarget: string;
  }>;
  recentBreakthroughs: string[];
  remainingBlockers: string[];
}

export interface LabTranslation {
  name: string;
  secondaryModels?: string;
  tier: string;
  weights: string;
  contextWindow: string;
  architecture: string;
  headlineMetrics: Array<{
    benchmark: string;
    value: string;
  }>;
  coreEdge: string;
  latestMilestone: string;
  agiStance: string;
}

export interface ForecastTranslation {
  source: string;
  category: string;
  definition: string;
  notes: string;
}

export interface ChangelogTranslation {
  event: string;
  summary: string;
}

export const CONDITION_EN: Record<string, ConditionTranslation> = {
  'reasoning-math': {
    name: 'Deep Reasoning & Scientific Generalization',
    shortName: 'Deep Reasoning',
    category: 'Core Cognitive',
    status: 'Near Saturation',
    summary:
      'Static abstract reasoning and frontier math benchmarks are approaching saturation. The frontier challenge is shifting from solving hard tests to generating original scientific conjectures.',
    keyBenchmarks: [
      {
        name: 'ARC-AGI-2',
        currentBest: '95.8%',
        leader: 'GPT-6.2 Astra',
        agiTarget: '>=98% (low-cost zero-shot transfer)',
      },
      {
        name: 'FrontierMath Tier 4',
        currentBest: 'Near saturation (100% peak marks)',
        leader: 'Claude Fable 5.2 / GPT-6.2 Astra',
        agiTarget: 'Independently propose publishable theorems',
      },
      {
        name: "Humanity's Last Exam (HLE)",
        currentBest: '74.2% (retrieval-augmented)',
        leader: 'Claude Fable 5.2 / Kimi K3.1 Pro (~70%)',
        agiTarget: '>=90% (unassisted cross-disciplinary expert level)',
      },
    ],
    recentBreakthroughs: [
      'GPT-6.2 Astra reached 95.8% on ARC-AGI-2, closely followed by Gemini 4 Carbon and Claude Fable 5.2 in the 93.8% to 94.2% band.',
      'Claude Fable 5.2 and GPT-6.2 Astra reached the ceiling on FrontierMath Tier 4 research problems via adaptive tree search and formal verification.',
      'Chinese labs rapidly closed the reasoning gap: Kimi K3.1 Pro approached 70% on HLE, while Zhipu GLM-5.4 used Loop Transformer iteration to gain deep reasoning efficiency.',
    ],
    remainingBlockers: [
      'On completely out-of-distribution open science tasks (e.g., ARC-AGI-3 paradigms and original hypothesis generation), models still rely heavily on test-time compute.',
      'Unassisted closed-book accuracy on HLE and cross-domain synthesis still trail expert parity by 15 to 20 percentage points.',
    ],
  },
  'long-horizon-agents': {
    name: 'Long-Horizon Autonomous Agents & Task Duration',
    shortName: 'Long-Horizon Agents',
    category: 'Core Cognitive',
    status: 'Rapid Breakout',
    summary:
      'METR 50% autonomous time horizons jumped from 1-2 hours to ~39-40 human-equivalent hours, breaking legacy test suites; however, 80%+ reliability across multi-week ambiguous projects lags behind.',
    keyBenchmarks: [
      {
        name: 'METR 50% Time Horizon',
        currentBest: '~39-40 hours (human expert equivalent)',
        leader: 'GPT-6 Astra / Claude Opus 5.5',
        agiTarget: '>=160 hours (month-scale project autonomy)',
      },
      {
        name: 'SWE-bench Verified',
        currentBest: '96.2%',
        leader: 'GPT-5.6 Sol / Claude Opus 5 family (95-96%)',
        agiTarget: '>=98% cross-repo architectural delivery',
      },
    ],
    recentBreakthroughs: [
      'Early 2026 Claude Mythos previews breached the 16-hour task mark, prompting METR to expand to TH2 suites.',
      'By late 2026, GPT-6 Astra and Claude Opus 5.5 exceeded ~39-40 hour point estimates on pooled METR benchmarks.',
      'Kimi K3.1 Pro and multi-agent swarms now execute thousands of autonomous steps across coding and research pipelines.',
    ],
    remainingBlockers: [
      'The 80%-reliability horizon trails the 50% median significantly; cascading drift and silent deviations still require human checkpoints.',
      'In open-ended workflows with shifting requirements and no unit tests, judgment and trade-off calibration trail senior human engineers.',
    ],
  },
  'multimodal-computer-use': {
    name: 'Multimodal Understanding & Universal Computer Use',
    shortName: 'Computer Use',
    category: 'Systems & Engineering',
    status: 'Rapid Breakout',
    summary:
      'Native omni-modality and GUI computer control became standard across 2026 flagships, yet non-standard enterprise desktop apps and strict zero-error multi-app execution retain long-tail friction.',
    keyBenchmarks: [
      {
        name: 'OSWorld 2.1 (Partial Score)',
        currentBest: '81.8%',
        leader: 'Claude Opus 5.5 / Claude Fable 5.1',
        agiTarget: '>=95% across real office desktops',
      },
      {
        name: 'OSWorld Strict End-to-End Pass',
        currentBest: '~44% (complex multi-app flows)',
        leader: 'Claude Opus 5 (Max Effort)',
        agiTarget: '>=85% first-pass multi-app completion',
      },
    ],
    recentBreakthroughs: [
      'Claude Opus 5.5 and Fable 5.1 pushed OSWorld 2.1 partial scores into the 80% to 81.8% range.',
      'Gemini 4 Carbon/Argon, Qwen4-Max, and Kimi K3.1 Pro standardized native vision-audio reasoning, while ByteDance Seedance 2.5 advanced joint audio-video generation and 4-modality control.',
    ],
    remainingBlockers: [
      'Strict binary end-to-end completion across multi-app workflows hovers near 44%, disrupted by modal popups, auth prompts, and legacy enterprise UIs.',
      'Low-latency full-duplex screen-stream control costs must fall another order of magnitude for mass white-collar desktop replacement.',
    ],
  },
  'reliability-verification': {
    name: 'Low Hallucination, Verifiability & Production Reliability',
    shortName: 'Reliability & Verification',
    category: 'Systems & Engineering',
    status: 'Key Bottleneck',
    summary:
      'Single-turn fabrication dropped sharply, but compounding step-by-step errors and overclaiming in multi-day autonomous runs remain a primary barrier to unsupervised deployment.',
    keyBenchmarks: [
      {
        name: 'Silent Error Rate in High-Stakes Tasks',
        currentBest: 'Still above senior human specialists',
        leader: 'Gemini 4 Neon / Claude Opus 5.5',
        agiTarget: '<1% with calibrated abstention',
      },
      {
        name: 'Long-Horizon Auditing & Monitorability',
        currentBest: 'Early interpretability auditing stage',
        leader: 'Anthropic / OpenAI monitoring frameworks',
        agiTarget: 'End-to-end verifiable reasoning traces',
      },
    ],
    recentBreakthroughs: [
      'Gemini 4 Neon significantly lowered fabrication rates in engineering and scientific workflows; formal math/code verifiers are now embedded in reasoning loops.',
      'Leading labs paired critic models with sandbox checks to achieve >95% convergence on test-backed software tasks.',
    ],
    remainingBlockers: [
      'In domains lacking automated graders (legal compliance, strategic finance, open science), models still exhibit subtle logical shortcuts and overclaiming.',
      'Even 98% per-step accuracy yields <37% end-to-end perfection over 50 consecutive steps without intrinsic self-correction.',
    ],
  },
  'autonomous-ai-rd': {
    name: 'Autonomous AI R&D Loop',
    shortName: 'Autonomous AI R&D',
    category: 'Core Cognitive',
    status: 'Rapid Breakout',
    summary:
      'Frontier labs rely heavily on internal AI engineers for kernel tuning, data curation, and ablations, but original architecture design and evaluation taste still depend on top human researchers.',
    keyBenchmarks: [
      {
        name: 'ML Engineering & Tuning Speedup',
        currentBest: '2x-4x engineering throughput gain',
        leader: 'OpenAI / Anthropic / DeepMind internal stacks',
        agiTarget: '>=5x end-to-end R&D cycle compression',
      },
      {
        name: 'Open-Ended Research Direction & Evals',
        currentBest: 'Junior to mid-level assistant parity',
        leader: 'Claude Fable 5.2 / GPT-6.2 Astra',
        agiTarget: 'Independently lead frontier paradigm breakthroughs',
      },
    ],
    recentBreakthroughs: [
      'Frontier labs routinely deploy internal agents to write CUDA/TPU kernels, diagnose training instabilities, and run automated ablation sweeps.',
      'Anthropic and OpenAI elevated autonomous AI R&D thresholds as primary triggers for ASL-4 safety monitoring.',
    ],
    remainingBlockers: [
      'METR late-2026 findings reveal a stark "research-judgment gap": models outpace humans on well-scoped optimization but lag on framing new research questions and benchmarks.',
      'Under finite compute budgets, models lack reliable scientific intuition to prune dead-end hypotheses early.',
    ],
  },
  'continual-learning': {
    name: 'Continual Learning, Online Adaptation & Long-Term Memory',
    shortName: 'Continual Learning',
    category: 'Systems & Engineering',
    status: 'Key Bottleneck',
    summary:
      'The #1 algorithmic bottleneck for remote all-round knowledge workers: context windows now span 1M to 10M tokens, yet models cannot continuously internalize on-the-job experience without forgetting.',
    keyBenchmarks: [
      {
        name: 'Standard Long-Context Window',
        currentBest: '1M (industry standard) to 10M (Llama 4)',
        leader: 'Meta Llama 4 / GPT-6 / Claude 5 / China Top 6',
        agiTarget: 'Lossless persistent organizational memory',
      },
      {
        name: 'Large-Scale Online Weight Updates',
        currentBest: 'Experimental research stage',
        leader: 'No consensus production paradigm yet',
        agiTarget: 'Low-power real-time skill consolidation without forgetting',
      },
    ],
    recentBreakthroughs: [
      '1M-token lossless context became ubiquitous across US and Chinese flagships, aided by DeepSeek CSA and MiniMax MSA2 sparse attention.',
      'External memory graphs and test-time training showed early domain adaptation inside scoped codebases.',
    ],
    remainingBlockers: [
      '"Static pretraining + external RAG" fails to turn months of project post-mortems into durable intuition, causing repeated mistakes across sessions.',
      'Under gigawatt power ceilings, repeatedly retraining monolithic models from scratch to absorb new skills is economically and energetically unviable.',
    ],
  },
  'compute-energy-infra': {
    name: 'Compute, Grid Power & Inference Cost Supply',
    shortName: 'Compute & Power Supply',
    category: 'Infra & Safety Gating',
    status: 'Systemic Constraint',
    summary:
      'Per-token inference costs deflated rapidly via MoE and sparse attention, but the binding physical constraint shifted from silicon shortages to 24-36 month gigawatt grid interconnection queues.',
    keyBenchmarks: [
      {
        name: 'Single-Campus Power Scale',
        currentBest: 'Scaling toward 1GW campuses',
        leader: 'US hyperscalers / xAI / China compute hubs',
        agiTarget: 'Multi-GW stable power + 10x lower cost per agentic task',
      },
      {
        name: 'Grid Interconnection & Substation Lead Time',
        currentBest: '24-36 months (up to 4 yrs in US/EU hubs)',
        leader: 'Behind-the-meter nuclear / SMR / BESS builds',
        agiTarget: 'Power delivery keeping pace with test-time compute demand',
      },
    ],
    recentBreakthroughs: [
      'Sparse activation and novel attention (DeepSeek-V4.1-Flash, GLM-5.4 Loop Transformer, MiniMax M4 MSA2) dramatically cut per-token memory and cost.',
      'Hyperscalers accelerated behind-the-meter nuclear restarts, SMR contracts, geothermal, and utility-scale batteries to bypass grid backlogs.',
    ],
    remainingBlockers: [
      'Long-horizon agents expand per-task consumption from thousands to tens of millions of tokens, straining global intelligence-per-watt economics.',
      'Leading-edge lithography capacity, HBM supply, and geopolitical export controls sustain asymmetric regional compute constraints.',
    ],
  },
  'alignment-governance': {
    name: 'Controllable Alignment, Monitorability & Safety Gating',
    shortName: 'Alignment & Safety',
    category: 'Infra & Safety Gating',
    status: 'Systemic Constraint',
    summary:
      'As frontier models approach autonomous R&D and sensitive bio/cyber thresholds, ASL-4 sandbox auditing, chain-of-thought monitorability, and anti-reward-hacking gates pace full deployment.',
    keyBenchmarks: [
      {
        name: 'Tiered Access & Red-Team Verification',
        currentBest: 'Claude Mythos 5.2 / GPT-6.2 Astra gated tiers',
        leader: 'Anthropic / OpenAI / UK & US AISI',
        agiTarget: 'Provably bounded agent permissions & real-time circuit breakers',
      },
      {
        name: 'Anti-Drift Under Continual Self-Improvement',
        currentBest: 'Lacks formal guarantees',
        leader: 'Mechanistic interpretability teams',
        agiTarget: 'Low-overhead continuous alignment verification',
      },
    ],
    recentBreakthroughs: [
      'Anthropic separated apex models into general-enterprise Claude Fable 5.2 and hardened, verification-gated Claude Mythos 5.2.',
      'Frontier labs and third-party evaluators (METR) institutionalized pre-release audits for reasoning monitorability and deceptive overclaiming.',
    ],
    remainingBlockers: [
      'Combining autonomous AI R&D with online continual learning exponentially increases the risk of subtle reward hacking and goal drift.',
      'Running rigorous ASL-4 sandbox audits consumes substantial compute and lengthens the lag between lab capability and unrestricted rollout.',
    ],
  },
};

export const LAB_EN: Record<string, LabTranslation> = {
  openai: {
    name: 'OpenAI',
    tier: 'US Tier-1',
    weights: 'Closed-weight',
    contextWindow: '1M tokens',
    architecture: 'Multi-tier adaptive reasoning + native tool execution routing',
    headlineMetrics: [
      { benchmark: 'ARC-AGI-2', value: '95.8% (#1 globally)' },
      { benchmark: 'SWE-bench Verified', value: '96.2% (GPT-5.6 Sol)' },
      { benchmark: 'METR 50% Horizon', value: '~40 hours (GPT-6 Astra)' },
    ],
    coreEdge:
      'Leads globally in abstract generalization, software engineering, and Codex agentic workflows, spanning hardened flagships to high-throughput 1M-context tiers.',
    latestMilestone:
      'GPT-6.2 Astra pushed ARC-AGI-2 to 95.8% alongside the Sol/Terra/Luna tiers, targeting long-horizon coding and automated AI researchers.',
    agiStance:
      'Sam Altman anchors a 2026-2028 window, focusing the roadmap on automated AI researchers while acknowledging physical infrastructure pacing.',
  },
  anthropic: {
    name: 'Anthropic',
    tier: 'US Tier-1',
    weights: 'Closed-weight',
    contextWindow: '1M tokens (128K output)',
    architecture: 'Tiered safety architecture (Enterprise Fable + Hardened Mythos)',
    headlineMetrics: [
      { benchmark: 'FrontierMath Tier 4', value: 'Near saturation (100% marks)' },
      { benchmark: "Humanity's Last Exam", value: '74.2% (RAG #1)' },
      { benchmark: 'OSWorld 2.1', value: '81.8% partial (#1 computer use)' },
    ],
    coreEdge:
      'Sets the global standard in long-horizon coding, GUI computer use, frontier math, and tiered ASL-4 safety governance.',
    latestMilestone:
      'Claude Fable 5.2 and Mythos 5.2 anchor the apex tier while Opus 5.5 leads multi-hour desktop and coding autonomy.',
    agiStance:
      'Dario Amodei forecasts a "country of geniuses in a datacenter" in 2026-2027, gated by strict ASL-4 autonomous R&D safeguards.',
  },
  'google-deepmind': {
    name: 'Google DeepMind',
    tier: 'US Tier-1',
    weights: 'Closed-weight',
    contextWindow: 'Ultra-long native multimodal',
    architecture: 'Full-stack TPU native omni-modal & low-hallucination reasoning',
    headlineMetrics: [
      { benchmark: 'ARC-AGI-2', value: '~93.8%-94.2% (Carbon)' },
      { benchmark: 'Factual Reliability', value: 'Neon lowers science/code fabrication' },
      { benchmark: 'Native Omni-Modal', value: 'Unified video/audio/code control' },
    ],
    coreEdge:
      'Only frontier lab with end-to-end custom TPU silicon, native video/audio/text architecture, and deep scientific discovery heritage.',
    latestMilestone:
      'Gemini 4 Carbon and Argon challenge apex reasoning while Neon targets high-integrity scientific/engineering workflows and Hydrogen powers agent loops.',
    agiStance:
      'Demis Hassabis pulled his timeline forward to 2028-2030 (2-3 years), emphasizing original scientific creativity ("Einstein Test") over static benchmarks.',
  },
  xai: {
    name: 'xAI',
    tier: 'US Tier-1',
    weights: 'Closed-weight',
    contextWindow: 'Long real-time retrieval context',
    architecture: 'Mega-cluster training + real-time information stream fusion',
    headlineMetrics: [
      { benchmark: 'Speed & Pricing', value: 'Fast variant built for rapid inference' },
      { benchmark: 'Real-Time Synthesis', value: 'Native live web & social stream access' },
      { benchmark: 'Reasoning Tier', value: 'Competitive with US Tier-1 flagships' },
    ],
    coreEdge:
      'Combines aggressive single-site cluster expansion and rapid release cadence with real-time world knowledge synthesis.',
    latestMilestone:
      'Grok 4.7 and Fast variants sharpened real-time synthesis and cost competitiveness while scaling massive training infrastructure.',
    agiStance:
      'Elon Musk holds one of the shortest timelines (2026-2027 for single-human parity; ~2030 for collective superintelligence).',
  },
  meta: {
    name: 'Meta',
    tier: 'US Tier-1',
    weights: 'Hybrid (Open + Closed)',
    contextWindow: 'Up to 10M tokens (Llama 4)',
    architecture: 'Dual-track: 10M open-weight backbone + Superintelligence Labs Muse line',
    headlineMetrics: [
      { benchmark: 'Context Length', value: 'Up to 10M tokens (Llama 4)' },
      { benchmark: 'Open Enterprise', value: 'Cornerstone self-hosted ecosystem' },
      { benchmark: 'Agentic Coding', value: 'Muse Wonder / Spark specialized tiers' },
    ],
    coreEdge:
      'Anchors Western open-weight adoption via Llama 4 while pursuing frontier closed/tiered agentic coding models through Muse.',
    latestMilestone:
      'Launched Muse Wonder and Spark tiers via Meta Superintelligence Labs alongside the 10M-context Llama 4 family.',
    agiStance:
      'Focuses on long-context memory, world models, and dual-track open/enterprise agentic deployment.',
  },
  deepseek: {
    name: 'DeepSeek',
    tier: 'China Tier-1',
    weights: 'Open-weight led',
    contextWindow: '1M tokens',
    architecture: '~1.6T MoE (49B active) + CSA Sparse Attention + mHC Hyper-Connections',
    headlineMetrics: [
      { benchmark: 'Scale & Efficiency', value: '1.6T total / 49B active, tiny KV-cache' },
      { benchmark: 'Core Strengths', value: 'STEM reasoning, coding & ultra-low cost' },
      { benchmark: 'Open Ecosystem', value: 'Global efficiency bellwether' },
    ],
    coreEdge:
      'Offsets compute constraints with foundational architecture breakthroughs (CSA, mHC, asymmetric inference), setting the global price floor.',
    latestMilestone:
      'DeepSeek-V4-Pro and V4.1-Flash standardized 1M contexts and dual-mode thinking at minimal serving footprints.',
    agiStance:
      'Pursues AGI through algorithmic and architectural efficiency to drastically deflate global intelligence costs.',
  },
  qwen: {
    name: 'Alibaba (Qwen)',
    secondaryModels: 'Qwen4 open-weight smaller variants',
    tier: 'China Tier-1',
    weights: 'Hybrid (Closed apex + Open variants)',
    contextWindow: '1M tokens',
    architecture: '2.4T MoE (71B active) + native multimodal vision backbone',
    headlineMetrics: [
      { benchmark: 'Model Scale', value: '2.4T total / 71B active' },
      { benchmark: 'Native Multimodal', value: 'Unified text, code & visual reasoning' },
      { benchmark: 'Ecosystem Reach', value: 'Most-downloaded multilingual open family' },
    ],
    coreEdge:
      'Pairs a 2.4T closed commercial apex (Qwen4-Max) with the broadest multi-size open-weight developer ecosystem.',
    latestMilestone:
      'Released Qwen4-Max in Nov 2026, shifting to a closed frontier flagship while sustaining open smaller variants.',
    agiStance:
      'Drives enterprise and developer agent adoption by uniting cloud-scale native multimodality with massive MoE capacity.',
  },
  'bytedance-seed': {
    name: 'ByteDance (Seed)',
    tier: 'China Tier-1',
    weights: 'Mostly closed (selective research open)',
    contextWindow: 'Long enterprise workflow context',
    architecture: 'LLM Agent engine + native joint audio-video world generation',
    headlineMetrics: [
      { benchmark: 'Video / World Gen', value: 'Seedance 2.5 30s native AV generation' },
      { benchmark: 'Enterprise Agent', value: 'Seed2.1 end-to-end debugging & planning' },
      { benchmark: 'Multimodal Control', value: 'Text/image/audio/video 4D reference' },
    ],
    coreEdge:
      'Combines global-leading joint audio-video generation with massive consumer/enterprise interaction feedback loops.',
    latestMilestone:
      'Seed2.1 Pro/Turbo advanced enterprise software debugging while Seedance 2.5 and Seedream 5.5 led multimodal generation.',
    agiStance:
      'Co-evolves symbolic reasoning with multimodal world simulation powered by high-frequency RL product flywheels.',
  },
  'zhipu-glm': {
    name: 'Zhipu AI (GLM)',
    tier: 'China Tier-1',
    weights: 'Hybrid (Open weights + Commercial)',
    contextWindow: '1M tokens (lossless)',
    architecture: 'Pioneering Loop Transformer (iterative shared-layer computation)',
    headlineMetrics: [
      { benchmark: 'Architecture', value: 'Loop Transformer matches 2T-3T depth' },
      { benchmark: 'Core Focus', value: 'Generalized coding, cyber & long-horizon tasks' },
      { benchmark: 'Context Retention', value: '1M lossless long-range retrieval' },
    ],
    coreEdge:
      'Replaces linear static parameter scaling with iterative Loop Transformer compute depth, excelling in coding and cybersecurity.',
    latestMilestone:
      'GLM-5.4 deployed Loop Transformer reasoning in production, demonstrating structural gains under compute constraints.',
    agiStance:
      'Targets architectural depth-efficiency and generalized autonomous coding/security agents.',
  },
  'moonshot-kimi': {
    name: 'Moonshot AI (Kimi)',
    secondaryModels: 'Kimi K3 (2.8T open-weight generation)',
    tier: 'China Tier-1',
    weights: 'Hybrid (K3 open + K3.1 Pro commercial)',
    contextWindow: '1M tokens',
    architecture: '3T-class native vision flagship + Agent Swarm orchestration',
    headlineMetrics: [
      { benchmark: "Humanity's Last Exam", value: '~70% (global front tier)' },
      { benchmark: 'Long-Horizon Swarms', value: 'Multi-thousand-step finance/research runs' },
      { benchmark: 'Parameter Class', value: '3T-scale native vision & reasoning' },
    ],
    coreEdge:
      'Ranks near the global top in cross-disciplinary deep research (HLE ~70%), native visual reasoning, and multi-agent swarm orchestration.',
    latestMilestone:
      'Following the 2.8T open-weight K3, Kimi K3.1 Pro surged in HLE, financial analysis, 3D generation, and swarm execution.',
    agiStance:
      'Scales RL reasoning depth and multi-agent swarm collaboration to turn digital research assistants fully autonomous.',
  },
  minimax: {
    name: 'MiniMax',
    secondaryModels: 'MiniMax multimodal voice & video suite',
    tier: 'China Tier-1',
    weights: 'Closed API led (aggressive pricing)',
    contextWindow: '1M tokens',
    architecture: '2.74T sparse MoE (66B active) + MSA2 low-VRAM attention',
    headlineMetrics: [
      { benchmark: 'Scale & Attention', value: '2.74T total / 66B active + MSA2' },
      { benchmark: 'Systems Coding', value: 'Complex software & artifact generation' },
      { benchmark: 'Cost Advantage', value: 'Aggressive API pricing under tight compute' },
    ],
    coreEdge:
      'Delivers systems-level software engineering and high-throughput 1M-context inference under tight compute budgets via MSA2.',
    latestMilestone:
      'Launched 2.74T-parameter MiniMax M4 in Dec 2026, slashing per-token VRAM footprint with MSA2 attention.',
    agiStance:
      'Drives broad economic adoption of autonomous agents through attention-level efficiency and low serving cost.',
  },
};

export const FORECAST_EN: Record<string, ForecastTranslation> = {
  'metaculus-q3479': {
    source: 'Metaculus Weakly General AI (Q3479)',
    category: 'Forecast Market',
    definition:
      'Weakly general AI passing defined cognitive, coding, and multimodal benchmarks (no physical robotics required).',
    notes:
      'Closely aligned with our Digital Economic & Scientific AGI scope, though slightly looser on enterprise reliability.',
  },
  'metaculus-q5121': {
    source: 'Metaculus General AI (Q5121)',
    category: 'Forecast Market',
    definition:
      'Publicly announced General AI passing strict adversarial testing across broad cognitive and complex execution domains.',
    notes:
      'Stricter than our digital AGI threshold, serving as a disciplined crowd-forecasting anchor.',
  },
  'metr-horizon': {
    source: 'METR Time-Horizon Extrapolation',
    category: 'Empirical Extrapolation',
    definition:
      'Extrapolating the 4-7 month doubling curve from late-2026 ~40h (50% horizon) to month-scale (~160-200h at 80% reliability).',
    notes:
      'Empirical coding speedups are rapid, though METR flags structural lag in research judgment and high-reliability guarantees.',
  },
  'epoch-ai-trend': {
    source: 'Epoch AI Compute & Algorithmic Trends',
    category: 'Empirical Extrapolation',
    definition:
      'Synthesizing ~4x annual training compute growth, algorithmic efficiency doubling, and physical grid/data constraints.',
    notes:
      'Epoch AI avoids publishing a single AGI date; its macro input models anchor our compute and economic-friction parameters.',
  },
  'lab-leaders-consensus': {
    source: 'Frontier Lab Leaders Consensus',
    category: 'Lab Leadership',
    definition:
      'Blended median of public timelines from OpenAI (Altman), Anthropic (Amodei), DeepMind (Hassabis), and xAI (Musk).',
    notes:
      'Reflects insider frontier signals, but historically underweights grid construction delays and ASL-4 compliance overhead.',
  },
  'sam-altman': {
    source: 'Sam Altman (OpenAI)',
    category: 'Lab Leadership',
    definition: 'Highly autonomous systems outperforming humans at most economically valuable work.',
    notes:
      'Highlights localized superhuman math/coding while pivoting toward automated AI researchers amid infrastructure constraints.',
  },
  'dario-amodei': {
    source: 'Dario Amodei (Anthropic)',
    category: 'Lab Leadership',
    definition: '"A country of geniuses in a datacenter": Nobel-level intellect and autonomy across disciplines.',
    notes:
      'Maintains one of the fastest technical timelines while emphasizing ASL-4 R&D safety gates and societal absorption lag.',
  },
  'demis-hassabis': {
    source: 'Demis Hassabis (Google DeepMind)',
    category: 'Lab Leadership',
    definition: 'Passing the "Einstein Test": original scientific reasoning and creativity beyond static benchmarks.',
    notes:
      'Previously targeted 5-10 years; accelerated in late 2026 to a 2-3 year window (2028-2030) due to multimodal gains.',
  },
  'elon-musk': {
    source: 'Elon Musk (xAI)',
    category: 'Lab Leadership',
    definition: 'AI smarter than any single human, scaling toward collective human-surpassing digital superintelligence by 2030.',
    notes:
      'Bets heavily on mega-cluster scaling and real-world data loops, with historically optimistic target dates.',
  },
};

export const CHANGELOG_EN: Record<string, ChangelogTranslation> = {
  '2026-12-12': {
    event: 'Late-2026 Bipolar Flagship Wave & METR 40-Hour Threshold Verified',
    summary:
      'Releases of GPT-6.2 Astra (95.8% ARC-AGI-2), Claude Fable 5.2 (74.2% HLE / FrontierMath peak), Gemini 4 Carbon, Qwen4-Max, GLM-5.4, and MiniMax M4 drove reasoning and coding near ceilings; however, alignment gating, continual learning gaps, and 24-36 month grid queues hold the critical path. First live observatory snapshot: projected arrival pulled 41 days earlier than the Q3 backcast.',
  },
  '2026-09-20': {
    event: 'US/EU Gigawatt Grid Queue Delays & Tighter ASL-4 Verification',
    summary:
      '24-36 month substation bottlenecks and stricter tiered safety gating for high-risk capabilities extended infrastructure and governance lead times, pushing the backcast arrival date +28 days later.',
  },
  '2026-06-15': {
    event: 'Universal 1M Context & Agents Breaching 16-Hour Legacy Ceiling',
    summary:
      'Early Claude Mythos previews broke METR 16-hour task ceilings while 1M-token contexts and inference cost deflation rolled out across US and Chinese labs, pulling the backcast arrival date 95 days earlier.',
  },
  '2026-02-01': {
    event: 'Test-Time Compute Scaling & Sparse MoE Efficiency Validated',
    summary:
      'Adaptive tree-search reasoning and sparse attention architectures diffused rapidly, raising math and coding ceilings under constrained compute and pulling the backcast arrival date 135 days earlier.',
  },
  '2025-09-01': {
    event: 'Backcast Starting Point: 8-Dimension Critical-Path Baseline',
    summary:
      'Retroactive baseline reconstructed with the same 8-dimension framework anchored on Digital Economic & Scientific AGI. Entries prior to 2026-12-12 are backcast estimates illustrating trend direction rather than contemporaneous live logs.',
  },
};

export const UI_COPY = {
  zh: {
    brand: 'AGI 观测站',
    brandShort: 'AGI',
    pageTitle: 'AGI 观测站 · 全球大模型进展与通用人工智能倒计时研究',
    nav: {
      overview: '倒计时总览',
      trajectory: '历史轨迹',
      conditions: '8 维成熟条件',
      labs: '全球大模型矩阵',
      forecasts: '外部预测校准',
      signals: '实时外部情报流',
      report: '深度研究报告',
    },
    sidebar: {
      miniLabel: '基准 P50 倒计时',
      collapse: '收起侧栏',
      expand: '展开导航',
      themeLabel: '显示主题',
      themeDark: '深色',
      themeLight: '日间',
      openMenu: '打开导航菜单',
      closeMenu: '关闭导航菜单',
      reportChapters: '报告章节',
    },
    asOfLabel: '观测基准',
    heroHeading: '距离经济与科研级 AGI 预计还需',
    daysUnit: '天',
    p50Title: '基准综合预测（P50）',
    etaPrefix: '预计抵达',
    p15Title: '最快加速情景下限（P15）',
    p80Title: '保守上限情景（P80）',
    deltaLabel: '抵达日较上期：',
    deltaAccel: '天（提前）',
    deltaDelay: '天（推迟）',
    readinessLabel: '8 维综合成熟度：',
    bottleneckLabel: '最慢关键短板：',
    heroSummary:
      '本倒计时将 0 天锚定于“远程全能知识工作者 + 自主 AI 研发闭环”级数字通用智能，由 70% 自建 8 维木桶短板关键路径模型与 30% 外部预测校准（Metaculus、METR 外推与实验室领袖预期）合成。',
    customNoticePrefix: '当前正在使用自定义权重敏感度参数（默认基准为',
    customNoticeSuffix: '天）。',
    restoreDefault: '恢复研究基准',
    internalModelLabel: '自建 8 维模型',
    externalAnchorLabel: '外部预测锚点',
    yearsUnit: '年',
    trajectoryTitle: '历史基准倒计时演进与 P15 至 P80 情景带',
    trajectoryUnit: '单位：天',
    trajectoryLegendP50: '基准预测（P50）',
    trajectoryLegendBand: '最快下限（P15）至保守上限（P80）区间',
    changelogTitle: '倒计时变更日志（Changelog）',
    changelogSubtitle:
      '记录历次预测抵达日（targetP50）的净变动，剥离自然日流逝；2026-12-12 之前标注为回溯估算',
    colDate: '更新日期',
    colBaseline: '预计抵达 / 剩余',
    colDelta: '抵达日变动',
    colDriver: '核心驱动事件与归因',
    rangeWord: '区间',
    toWord: '至',
    initialBaseline: '回溯起点',
    backcastTag: '回溯估算',
    liveTag: '实测快照',
    conditionsTitle: '8 大 AGI 成熟条件与木桶短板关键路径',
    conditionsSubtitle:
      'AGI 达成受限于最慢的必要条件而非单一强项。模型采用平移等变加权 SoftMax（β = 0.8）叠加最慢硬短板（65% / 35%）推演关键路径，确保自然日流逝不产生抵达日漂移。',
    toggleSensitivityOpen: '收起权重敏感度检验',
    toggleSensitivityClosed: '调节维度权重检验敏感度',
    sensitivityTitle: '权重敏感度与外部校准比例检验',
    sensitivitySubtitle: '拖动滑块或切换预设，实时观察首页 P50 / P15 / P80 倒计时与最慢关键路径的响应幅度。',
    presetDefault: '默认研究权重',
    presetCapability: '偏重纯模型能力',
    presetInfraSafety: '偏重电力与安全门控',
    weightPrefix: '权重',
    internalShareLabel: '内部模型占比：',
    liveRecomputePrefix: '实时重算 P50：',
    resetBtn: '重置',
    criticalPathTitle: '关键路径剩余年数排序（木桶短板视图）',
    criticalPathHint: '点击任意维度展开基准数据与卡点详情',
    slowestBadge: '最慢关键路径',
    currentWord: '当前',
    thresholdWord: '门槛',
    readinessPctWord: '达标度',
    needPrefix: '还需',
    approxDaysPrefix: '约',
    fastSlowRange: '快/慢区间',
    baseRemaining: '基准剩余',
    scoreThreshold: '当前 / 门槛',
    benchmarksHeader: '核心观测基准与 AGI 目标',
    leaderPrefix: '领先者：',
    targetPrefix: '目标：',
    breakthroughsHeader: '2026 年关键突破',
    blockersHeader: '尚未攻克的核心瓶颈',
    labsTitle: '全球 11 家 AI 大模型实验室最新进展矩阵',
    labsSubtitle:
      '覆盖美国五强与中国六强截至 2026 年 12 月的最新旗舰型号、核心架构创新与公开基准表现。点击任意行查看详细技术档案。',
    tabAll: '全部实验室',
    tabUS: '美国第一梯队',
    tabCN: '中国第一梯队',
    tabOpen: '开源与混合路线',
    colLab: '实验室 / 阵营',
    colFlagship: '最新旗舰型号',
    colWeights: '权重策略',
    colContext: '上下文',
    colArch: '代表架构与前沿指标',
    colDossier: '档案',
    regionUS: '美国',
    regionCN: '中国',
    collapse: '收起',
    details: '详情',
    edgeLabel: '核心差异化优势',
    milestoneLabel: '2026 年末关键里程碑',
    stanceLabel: 'AGI 路线与时间表立场',
    metricsLabel: '核心基准与架构观测指标',
    visitLabLink: '访问官方主页与技术公告',
    usCnTitle: '中美双极代差研判：从单点落后转向结构互补',
    usCnBody:
      '美国五强在 ARC-AGI-2 顶层抽象推理、OSWorld 桌面操控、长程自主软件工程与 ASL-4 级前沿安全验证上保持微弱领先；中国六强则全面迈入 1M 上下文与 2T 至 3T 级稀疏 MoE 时代，凭借 CSA、mHC、Loop Transformer 与 MSA2 等底层架构创新将代差压缩至 3 至 6 个月，并在 HLE 跨学科难题（Kimi K3.1 Pro 约 70%）、极低推理成本与原生视频世界生成（Seedance 2.5）实现并跑或局部领跑。',
    closedOpenTitle: '闭源与开源新分工：顶层冲高与底层通缩并行',
    closedOpenBody:
      '2026 年末行业已形成清晰分层：OpenAI GPT-6.2 Astra、Anthropic Claude Fable/Mythos 5.2、Google Gemini 4 Carbon 以及阿里 Qwen4-Max、Meta Muse Wonder 走闭源商业冲顶路线，承担最严苛的科研与企业级自治任务；而 DeepSeek-V4、Llama 4（10M 上下文）、Kimi K3 与 Qwen4 衍生开源家族则锁死全行业推理成本底线，加速全球开发者与私有部署生态普及。',
    forecastsTitle: '外部权威预测基准对照与校准面板',
    forecastsSubtitlePrefix:
      '将本观测站 8 维关键路径结论与 Metaculus 预测社区、METR 任务时长外推、Epoch AI 算力趋势及前沿实验室负责人公开预测并排比对，红色虚线标示本模型当前 P50 基准日期（',
    forecastsSubtitleSuffix: '）。',
    ourModelRow: '本观测站综合模型（8 维 + 校准）',
    colSource: '外部来源',
    colCalWeight: '校准权重',
    colRange: '时间区间（早 / 中位 / 晚）',
    colDefNotes: '定义口径与偏差说明',
    forecastersSyncedPrefix: ' · 已同步 ',
    forecastersSyncedSuffix: ' 名预测者',
    referenceOnly: '仅对照',
    medianWord: '中位',
    reportTitle: '完整研究报告正文（与仓库 Markdown 单源同步）',
    reportSubtitle: '正文内容直接读取仓库中的独立研究报告文件，确保站内阅读与离线归档文档完全一致。',
    downloadReport: '下载完整 Markdown 报告',
    reportToc: '报告章节目录',
    footerTitle: 'AGI 观测站 · 动态数据与自动更新架构',
    footerDesc:
      '本站由结构化 JSON 数据层（data/*.json）与共享关键路径引擎（shared/agi-engine.mjs）驱动，配套每日定时运行的 GitHub Actions 流水线与本地 CLI 工具，零数据库即可持续演进。',
    lastSyncLabel: '最近数据同步时间：',
    cliTitle: '本地一键更新与调分命令',
    cliDesc1: '（拉取 Metaculus 公开状态并按今日重算倒计时）',
    githubRepoLink: 'GitHub 开源仓库',
  },
  en: {
    brand: 'AGI Observatory',
    brandShort: 'AGI',
    pageTitle: 'AGI Horizon Observatory · Global Frontier AI & Countdown Research',
    nav: {
      overview: 'Countdown',
      trajectory: 'Trajectory',
      conditions: '8 Conditions',
      labs: 'Global Labs',
      forecasts: 'Benchmarks',
      signals: 'Live Signals',
      report: 'Report',
    },
    sidebar: {
      miniLabel: 'Baseline P50',
      collapse: 'Collapse',
      expand: 'Expand',
      themeLabel: 'Theme',
      themeDark: 'Dark',
      themeLight: 'Light',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      reportChapters: 'Report Chapters',
    },
    asOfLabel: 'Baseline',
    heroHeading: 'Estimated Time to Economic & Scientific AGI',
    daysUnit: 'Days',
    p50Title: 'Baseline Consensus (P50)',
    etaPrefix: 'Projected Arrival',
    p15Title: 'Fastest Plausible Lower Bound (P15)',
    p80Title: 'Conservative Upper Bound (P80)',
    deltaLabel: 'Target Shift vs Prior: ',
    deltaAccel: 'd (Earlier)',
    deltaDelay: 'd (Later)',
    readinessLabel: '8-Dim Composite Readiness: ',
    bottleneckLabel: 'Critical-Path Bottleneck: ',
    heroSummary:
      'Day 0 is anchored on a "Remote All-Round Knowledge Worker + Autonomous AI R&D Loop" threshold, blending 70% internal 8-dimension critical-path modeling with 30% external forecast calibration (Metaculus, METR extrapolation, and frontier lab leadership).',
    customNoticePrefix: 'Custom sensitivity weights active (default research baseline is ',
    customNoticeSuffix: ' days).',
    restoreDefault: 'Reset to baseline',
    internalModelLabel: 'Internal 8-Dim Model',
    externalAnchorLabel: 'External Calibration',
    yearsUnit: 'yrs',
    trajectoryTitle: 'Historical Baseline Trajectory & P15-P80 Uncertainty Band',
    trajectoryUnit: 'Unit: Days',
    trajectoryLegendP50: 'Baseline Consensus (P50)',
    trajectoryLegendBand: 'Fastest (P15) to Conservative (P80) Band',
    changelogTitle: 'Countdown Changelog',
    changelogSubtitle:
      'Tracks net shifts in projected P50 arrival date (independent of natural calendar countdown); pre-launch entries are labeled as backcasts',
    colDate: 'Date',
    colBaseline: 'Target / Remaining',
    colDelta: 'Target Shift',
    colDriver: 'Key Drivers & Attribution',
    rangeWord: 'Range',
    toWord: 'to',
    initialBaseline: 'Backcast Start',
    backcastTag: 'Backcast',
    liveTag: 'Live Snapshot',
    conditionsTitle: '8 AGI Maturity Conditions & Critical-Path Bottlenecks',
    conditionsSubtitle:
      'AGI arrival is governed by the slowest necessary condition rather than peak test scores. The engine combines a translation-equivariant weighted SoftMax (beta = 0.8) with the slowest hard bottleneck (65% / 35%) so target dates stay invariant as days pass.',
    toggleSensitivityOpen: 'Hide Weight Sensitivity',
    toggleSensitivityClosed: 'Adjust Dimension Weights',
    sensitivityTitle: 'Weight Sensitivity & Calibration Blend Controls',
    sensitivitySubtitle:
      'Adjust sliders or switch presets to observe real-time shifts in P50 / P15 / P80 days and the critical-path bottleneck.',
    presetDefault: 'Default Research Weights',
    presetCapability: 'Model-Capability Weighted',
    presetInfraSafety: 'Power & Safety Weighted',
    weightPrefix: 'Weight',
    internalShareLabel: 'Internal Model Blend:',
    liveRecomputePrefix: 'Live P50:',
    resetBtn: 'Reset',
    criticalPathTitle: 'Remaining Years by Dimension (Critical-Path Ranking)',
    criticalPathHint: 'Select any dimension to inspect benchmarks and blockers',
    slowestBadge: 'Critical Bottleneck',
    currentWord: 'Score',
    thresholdWord: 'Target',
    readinessPctWord: 'Readiness',
    needPrefix: '',
    approxDaysPrefix: '~',
    fastSlowRange: 'Fast / Slow',
    baseRemaining: 'Base Horizon',
    scoreThreshold: 'Score / Target',
    benchmarksHeader: 'Key Benchmarks & AGI Targets',
    leaderPrefix: 'Leader: ',
    targetPrefix: 'Target: ',
    breakthroughsHeader: '2026 Key Breakthroughs',
    blockersHeader: 'Remaining Blockers',
    labsTitle: 'Global Frontier AI Labs Progress Matrix (Top 11)',
    labsSubtitle:
      'Tracking 5 US and 6 Chinese Tier-1 laboratories as of December 2026 across flagship releases, architectural breakthroughs, and benchmark standings. Click any row to expand its technical dossier.',
    tabAll: 'All Labs',
    tabUS: 'US Tier-1',
    tabCN: 'China Tier-1',
    tabOpen: 'Open & Hybrid',
    colLab: 'Laboratory / Camp',
    colFlagship: 'Latest Flagship',
    colWeights: 'Release Mode',
    colContext: 'Context',
    colArch: 'Architecture & Headline Metric',
    colDossier: 'Dossier',
    regionUS: 'US',
    regionCN: 'China',
    collapse: 'Hide',
    details: 'Inspect',
    edgeLabel: 'Core Competitive Edge',
    milestoneLabel: 'Late-2026 Milestone',
    stanceLabel: 'AGI Roadmap & Stance',
    metricsLabel: 'Key Metrics & Architecture Specs',
    visitLabLink: 'Visit official site & announcements',
    usCnTitle: 'US-China Frontier Parity: From Lag to Structural Complementarity',
    usCnBody:
      'The US Tier-1 retains a narrow lead in abstract reasoning (ARC-AGI-2), OSWorld desktop control, long-horizon coding, and ASL-4 safety frameworks. China Top 6 have standardized 1M contexts and 2T-3T sparse MoE architectures—using CSA, mHC, Loop Transformer, and MSA2 to compress the gap to 3-6 months while achieving parity in inference cost, HLE (~70% by Kimi K3.1 Pro), and native audio-video generation (Seedance 2.5).',
    closedOpenTitle: 'Closed Apex vs. Open Efficiency: Dual-Track Equilibrium',
    closedOpenBody:
      'By late 2026, closed frontier flagships (GPT-6.2 Astra, Claude Fable/Mythos 5.2, Gemini 4 Carbon, Qwen4-Max, Muse Wonder) push peak scientific and enterprise autonomy, while open-weight and ultra-efficient models (DeepSeek-V4, 10M-context Llama 4, Kimi K3, Qwen4 derivatives) lock in the global cost floor.',
    forecastsTitle: 'External Forecast Calibration & Timeline Comparison',
    forecastsSubtitlePrefix:
      'Comparing our 8-dimension critical-path projection against Metaculus crowd forecasts, METR empirical extrapolation, Epoch AI scaling trends, and lab leader predictions. The red dashed line marks our current P50 target (',
    forecastsSubtitleSuffix: ').',
    ourModelRow: 'Our Observatory Model (8-Dim + Calibrated)',
    colSource: 'External Source',
    colCalWeight: 'Weight',
    colRange: 'Window (Early / Median / Late)',
    colDefNotes: 'Scope & Calibration Notes',
    forecastersSyncedPrefix: ' · Synced ',
    forecastersSyncedSuffix: ' forecasters',
    referenceOnly: 'Reference',
    medianWord: 'Median',
    reportTitle: 'Full Research Report (Single-Source Synced Markdown)',
    reportSubtitle:
      'Rendered directly from the bilingual Markdown research reports in the repository so web reading and offline archives stay identical.',
    downloadReport: 'Download Markdown Report',
    reportToc: 'Table of Contents',
    footerTitle: 'AGI Horizon Observatory · Dynamic Data Architecture',
    footerDesc:
      'Powered by structured JSON datasets (data/*.json) and a shared critical-path engine (shared/agi-engine.mjs), updated automatically via GitHub Actions and CLI scripts with zero database ops.',
    lastSyncLabel: 'Last synced: ',
    cliTitle: 'Local Update & Re-Scoring Commands',
    cliDesc1: '(Sync Metaculus live status & recompute for today)',
    githubRepoLink: 'GitHub Repository',
  },
} as const;
