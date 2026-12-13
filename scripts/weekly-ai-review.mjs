#!/usr/bin/env node
/**
 * AGI Horizon Observatory - Weekly AI Intelligence Review & PR Proposal Generator
 *
 * Reads data/live-signals.json + current conditions.json & labs.json.
 * - If LLM_API_KEY (or OPENAI_API_KEY) is set, calls an OpenAI-compatible chat completions
 *   endpoint to propose bounded JSON updates to conditions/labs/changelog (with strict validation).
 * - Without an API key, runs deterministic mismatch & keyword detection across live signals
 *   and produces data/weekly-digest.json + a structured Markdown PR summary.
 *
 * Usage:
 *   node scripts/weekly-ai-review.mjs
 *   node scripts/weekly-ai-review.mjs --dry-run
 *   node scripts/weekly-ai-review.mjs --summary-out /tmp/weekly-pr.md
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

function parseArgs(argv) {
  const args = { dryRun: false, summaryOut: '' };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dry-run') args.dryRun = true;
    else if (argv[i] === '--summary-out' && argv[i + 1]) args.summaryOut = argv[++i];
  }
  return args;
}

async function readJson(name) {
  return JSON.parse(await fs.readFile(path.join(DATA_DIR, name), 'utf8'));
}

async function writeJson(name, data) {
  await fs.writeFile(path.join(DATA_DIR, name), JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function detectDeterministicSignals(signals, labs) {
  const candidates = [];
  const anns = signals.latestAnnouncements || [];
  const hfReleases = signals.latestOpenReleases || [];

  // Check if any announcement introduces a model version not yet in labs.json flagship/secondaryModels
  for (const item of anns) {
    const title = item.title || '';
    const modelMatch = title.match(/\b(GPT-\d+(?:\.\d+)?(?:\s+\w+)?|Claude\s+\w+\s*\d+(?:\.\d+)?|Gemini\s+\d+(?:\.\d+)?(?:\s+\w+)?|Grok\s+\d+(?:\.\d+)?)\b/i);
    if (modelMatch) {
      const mentioned = modelMatch[1];
      const matchedLab = labs.find((l) => {
        const hay = `${l.flagship} ${l.secondaryModels}`.toLowerCase();
        return (
          title.toLowerCase().includes(l.name.toLowerCase().split('（')[0]) ||
          item.source.toLowerCase().includes(l.id.split('-')[0])
        ) && !hay.includes(mentioned.toLowerCase());
      });
      if (matchedLab) {
        candidates.push({
          type: 'new-flagship-detected',
          labId: matchedLab.id,
          labName: matchedLab.name,
          detectedModel: mentioned,
          currentFlagship: matchedLab.flagship,
          source: item.source,
          date: item.date,
          title: item.title,
          url: item.url,
        });
      }
    }
  }

  // Check HuggingFace releases with high likes (>1000) not explicitly in flagship/secondaryModels
  for (const rel of hfReleases) {
    if ((rel.likes || 0) < 1000) continue;
    const shortName = rel.modelId.split('/').pop() || rel.modelId;
    const lab = labs.find((l) => l.id === rel.labId);
    if (!lab) continue;
    const normalize = (s) => s.toLowerCase().replace(/[-_]/g, ' ');
    const hay = normalize(`${lab.flagship} ${lab.secondaryModels}`);
    const coreToken = normalize(shortName.replace(/[-_](FP8|BF16|Instruct|\d{4})$/i, ''));
    if (coreToken && !hay.includes(coreToken)) {
      candidates.push({
        type: 'hf-trending-release',
        labId: lab.id,
        labName: lab.name,
        detectedModel: rel.modelId,
        currentFlagship: lab.flagship,
        date: rel.lastModified,
        likes: rel.likes,
        url: rel.url,
      });
    }
  }

  // Keyword mapping to AGI maturity dimensions
  const dimensionHints = [];
  const rules = [
    { id: 'compute-energy-infra', re: /\b(power grid|gigawatt|nuclear|smr|electricity|data center)\b/i },
    { id: 'alignment-governance', re: /\b(adversar|safety|asl-4|alignment|cyber|monitorability)\b/i },
    { id: 'long-horizon-agents', re: /\b(agentic|time horizon|metr|autonomous|swe-bench)\b/i },
    { id: 'reasoning-math', re: /\b(arc-agi|frontiermath|reasoning|theorem|olympiad)\b/i },
    { id: 'continual-learning', re: /\b(continual learning|online adaptation|test-time training|memory)\b/i },
  ];
  for (const item of anns) {
    for (const r of rules) {
      if (r.re.test(item.title)) {
        dimensionHints.push({
          conditionId: r.id,
          source: item.source,
          date: item.date,
          title: item.title,
          url: item.url,
        });
      }
    }
  }

  return { candidates, dimensionHints };
}

async function runLlmProposal({ signals, conditions, labs, state }) {
  const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'gpt-4.1-mini';

  const systemPrompt = `You are the Senior Research Analyst for AGI Horizon Observatory.
Inspect recent verified external AI signals and compare them against the current 8 AGI maturity conditions and 11 frontier lab profiles.
Only propose conservative, evidence-backed updates grounded strictly in the provided URLs.
Output valid JSON matching this schema:
{
  "hasMaterialChange": boolean,
  "conditionUpdates": [
    { "id": "<condition-id>", "newScore": number, "rationale": string, "sourceUrl": string }
  ],
  "labUpdates": [
    { "id": "<lab-id>", "flagship": string, "secondaryModels": string, "latestMilestone": string, "sourceUrl": string }
  ],
  "eventTitleZh": string,
  "eventTitleEn": string,
  "summaryZh": string,
  "summaryEn": string
}
Rules:
- Weekly condition score delta MUST NOT exceed +/- 4 points.
- Never invent benchmarks or URLs not present in the input signals.
- If no clear score change is warranted, return empty arrays and set hasMaterialChange=false.`;

  const userPayload = {
    asOfDate: new Date().toISOString().slice(0, 10),
    currentP50Days: state.p50Days,
    currentTargetP50: state.targetDates?.p50,
    conditions: conditions.map((c) => ({
      id: c.id,
      name: c.name,
      score: c.score,
      threshold: c.threshold,
      assessedAt: c.assessedAt,
    })),
    labs: labs.map((l) => ({
      id: l.id,
      name: l.name,
      flagship: l.flagship,
      secondaryModels: l.secondaryModels,
    })),
    liveSignals: {
      latestAnnouncements: signals.latestAnnouncements,
      latestOpenReleases: signals.latestOpenReleases,
      latestEpochModels: signals.latestEpochModels,
    },
  };

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: JSON.stringify(userPayload) },
      ],
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    throw new Error(`LLM API HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) return null;
  return { model, proposal: JSON.parse(content) };
}

function buildPrMarkdown({ today, signals, deterministic, llmResult, appliedUpdates }) {
  const lines = [
    `## AGI Horizon Observatory · Weekly Intelligence Review (${today})`,
    '',
    llmResult
      ? `> Mode: **AI-Assisted Structured Review** (\`${llmResult.model}\`)`
      : `> Mode: **Deterministic Signal Scan** (set \`LLM_API_KEY\` or \`OPENAI_API_KEY\` in repository Secrets to enable automated JSON score/flagship proposals)`,
    '',
  ];

  if (appliedUpdates.length > 0) {
    lines.push('### Proposed Data Updates Applied in This PR', '');
    for (const u of appliedUpdates) {
      lines.push(`- ${u}`);
    }
    lines.push('');
  } else {
    lines.push(
      '### Status',
      '',
      '- Refreshed `data/live-signals.json` and `data/weekly-digest.json`. No automatic score mutation was applied without review.',
      ''
    );
  }

  if (deterministic.candidates.length > 0) {
    lines.push('### Detected Model Releases vs. Current `labs.json`', '');
    for (const c of deterministic.candidates) {
      if (c.type === 'new-flagship-detected') {
        lines.push(
          `- **${c.labName}**: Detected **\`${c.detectedModel}\`** in [${c.title}](${c.url}) (${c.date}) — current flagship listed: \`${c.currentFlagship}\``
        );
      } else {
        lines.push(
          `- **${c.labName}** (HuggingFace): [\`${c.detectedModel}\`](${c.url}) (${c.date}, ${c.likes} likes) — current flagship: \`${c.currentFlagship}\``
        );
      }
    }
    lines.push('');
  }

  if (deterministic.dimensionHints.length > 0) {
    lines.push('### Signals Relevant to the 8 AGI Maturity Dimensions', '');
    for (const h of deterministic.dimensionHints.slice(0, 8)) {
      lines.push(`- \`${h.conditionId}\`: [${h.source}] [${h.title}](${h.url}) (${h.date})`);
    }
    lines.push('');
  }

  lines.push('### Latest Official Lab & Eval Feed Items', '');
  for (const a of (signals.latestAnnouncements || []).slice(0, 8)) {
    lines.push(`- **${a.source}** (${a.date}): [${a.title}](${a.url})`);
  }
  lines.push('');

  lines.push(
    '---',
    '### Review Checklist Before Merging',
    '- [ ] Verify any newly detected flagship models (`labs.json`) and update benchmarks if needed.',
    '- [ ] If a condition score shifted, confirm `npm run update:data -- --set-condition <id>=<score>` reflects verified evidence.',
    '- [ ] Confirm `npm run build` passes cleanly.'
  );

  return lines.join('\n') + '\n';
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const today = new Date().toISOString().slice(0, 10);

  const [signals, conditions, labs, state] = await Promise.all([
    readJson('live-signals.json'),
    readJson('conditions.json'),
    readJson('labs.json'),
    readJson('agi-state.json'),
  ]);

  const deterministic = detectDeterministicSignals(signals, labs);
  const appliedUpdates = [];
  let llmResult = null;

  try {
    llmResult = await runLlmProposal({ signals, conditions, labs, state });
  } catch (err) {
    console.warn(`[warn] LLM review skipped due to error: ${err instanceof Error ? err.message : err}`);
  }

  // Apply bounded, validated LLM updates if provided
  const validConditionArgs = [];
  let labsChanged = false;
  if (llmResult?.proposal?.hasMaterialChange) {
    const p = llmResult.proposal;
    for (const cu of p.conditionUpdates || []) {
      const target = conditions.find((c) => c.id === cu.id);
      const nextScore = Math.round(Number(cu.newScore));
      if (!target || !Number.isFinite(nextScore)) continue;
      const delta = nextScore - target.score;
      if (Math.abs(delta) === 0 || Math.abs(delta) > 4 || nextScore < 0 || nextScore > 100) continue;
      validConditionArgs.push(`--set-condition`, `${target.id}=${nextScore}`);
      appliedUpdates.push(
        `Condition \`${target.id}\`: \`${target.score}\` -> \`${nextScore}\` (${cu.rationale} · [source](${cu.sourceUrl}))`
      );
    }

    for (const lu of p.labUpdates || []) {
      const lab = labs.find((l) => l.id === lu.id);
      if (!lab || !lu.flagship) continue;
      if (lu.flagship !== lab.flagship || (lu.latestMilestone && lu.latestMilestone !== lab.latestMilestone)) {
        appliedUpdates.push(
          `Lab \`${lab.id}\`: flagship \`${lab.flagship}\` -> \`${lu.flagship}\` ([source](${lu.sourceUrl}))`
        );
        lab.flagship = lu.flagship;
        if (lu.secondaryModels) lab.secondaryModels = lu.secondaryModels;
        if (lu.latestMilestone) lab.latestMilestone = lu.latestMilestone;
        lab.releaseWindow = today.slice(0, 7);
        labsChanged = true;
      }
    }
  }

  const digest = {
    generatedAtIso: new Date().toISOString(),
    asOfDate: today,
    mode: llmResult ? `ai-assisted:${llmResult.model}` : 'deterministic-scan',
    detectedCandidates: deterministic.candidates,
    dimensionHints: deterministic.dimensionHints,
    appliedUpdates,
  };

  const prMarkdown = buildPrMarkdown({
    today,
    signals,
    deterministic,
    llmResult,
    appliedUpdates,
  });

  if (args.summaryOut) {
    await fs.writeFile(args.summaryOut, prMarkdown, 'utf8');
  }

  if (args.dryRun) {
    console.log(prMarkdown);
    console.log('[dry-run] No data files modified.');
    return;
  }

  await writeJson('weekly-digest.json', digest);
  if (labsChanged) {
    await writeJson('labs.json', labs);
  }
  if (validConditionArgs.length > 0) {
    const updaterArgs = [
      path.join(ROOT, 'scripts', 'update-agi-data.mjs'),
      '--as-of',
      today,
      ...validConditionArgs,
    ];
    if (llmResult?.proposal?.eventTitleZh) {
      updaterArgs.push('--event', llmResult.proposal.eventTitleZh);
    }
    if (llmResult?.proposal?.summaryZh) {
      updaterArgs.push('--note', llmResult.proposal.summaryZh);
    }
    execFileSync(process.execPath, updaterArgs, { stdio: 'inherit', cwd: ROOT });
  }

  console.log(`[ok] Wrote data/weekly-digest.json (candidates=${deterministic.candidates.length}, hints=${deterministic.dimensionHints.length})`);
}

main().catch((err) => {
  console.error('[error]', err);
  process.exit(1);
});
