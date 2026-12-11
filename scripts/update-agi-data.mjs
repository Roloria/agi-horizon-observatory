#!/usr/bin/env node
/**
 * AGI Horizon Observatory - Dynamic Data Updater & Countdown Recomputer
 *
 * Usage:
 *   node scripts/update-agi-data.mjs
 *   node scripts/update-agi-data.mjs --dry-run
 *   node scripts/update-agi-data.mjs --set-condition continual-learning=54 --note "突破在线权重更新范式"
 *   node scripts/update-agi-data.mjs --as-of 2027-01-15 --note "月度例行重算"
 *
 * Optional environment variable:
 *   METACULUS_API_TOKEN - If provided, pulls live community median/bounds from Metaculus Q3479 & Q5121.
 *                         Without a token, syncs public live metadata (forecaster counts & status).
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeAgiCountdown, formatIsoDate } from '../shared/agi-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

function parseArgs(argv) {
  const args = {
    dryRun: false,
    skipNetwork: false,
    asOf: formatIsoDate(new Date()),
    note: '',
    eventTitle: '',
    conditionUpdates: [],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--dry-run') args.dryRun = true;
    else if (token === '--skip-network') args.skipNetwork = true;
    else if (token === '--as-of' && argv[i + 1]) args.asOf = argv[++i];
    else if (token === '--note' && argv[i + 1]) args.note = argv[++i];
    else if (token === '--event' && argv[i + 1]) args.eventTitle = argv[++i];
    else if (token === '--set-condition' && argv[i + 1]) {
      const pair = argv[++i];
      const [id, rawScore] = pair.split('=');
      if (id && rawScore !== undefined) {
        args.conditionUpdates.push({ id: id.trim(), score: Number(rawScore) });
      }
    }
  }
  return args;
}

async function readJson(filename) {
  const raw = await fs.readFile(path.join(DATA_DIR, filename), 'utf8');
  return JSON.parse(raw);
}

async function writeJson(filename, data) {
  const formatted = JSON.stringify(data, null, 2) + '\n';
  await fs.writeFile(path.join(DATA_DIR, filename), formatted, 'utf8');
}

async function syncMetaculusQuestion(questionId) {
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'AGI-Horizon-Observatory/1.0',
  };
  const token = process.env.METACULUS_API_TOKEN;
  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://www.metaculus.com/api/posts/${questionId}/`, {
      headers,
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    const q = payload.question || {};
    const agg =
      q.aggregations?.recency_weighted?.latest ||
      q.aggregations?.unweighted?.latest ||
      null;

    const toDate = (ts) =>
      typeof ts === 'number' && Number.isFinite(ts)
        ? new Date(ts * 1000).toISOString().slice(0, 10)
        : null;

    const medianDate = agg?.centers?.[0] ? toDate(agg.centers[0]) : null;
    const earlyDate = agg?.interval_lower_bounds?.[0]
      ? toDate(agg.interval_lower_bounds[0])
      : null;
    const lateDate = agg?.interval_upper_bounds?.[0]
      ? toDate(agg.interval_upper_bounds[0])
      : null;

    return {
      ok: true,
      questionId,
      forecasters: payload.nr_forecasters ?? null,
      status: payload.status ?? 'open',
      editedAt: payload.edited_at ?? new Date().toISOString(),
      medianDate,
      earlyDate,
      lateDate,
      sourceMode: medianDate ? 'live-authenticated' : 'public-metadata',
    };
  } catch (err) {
    return {
      ok: false,
      questionId,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [conditions, forecasts, changelog] = await Promise.all([
    readJson('conditions.json'),
    readJson('forecasts.json'),
    readJson('changelog.json'),
  ]);

  let prevState = null;
  try {
    prevState = await readJson('agi-state.json');
  } catch {
    prevState = null;
  }

  // 1. Apply any CLI condition score updates
  let conditionsChanged = false;
  for (const upd of args.conditionUpdates) {
    const target = conditions.find((c) => c.id === upd.id);
    if (!target) {
      console.warn(`[warn] Unknown condition id: ${upd.id}`);
      continue;
    }
    if (!Number.isFinite(upd.score) || upd.score < 0 || upd.score > 100) {
      console.warn(`[warn] Invalid score for ${upd.id}: ${upd.score}`);
      continue;
    }
    console.log(`[update] Condition ${target.id}: ${target.score} -> ${upd.score}`);
    target.score = upd.score;
    conditionsChanged = true;
  }

  // 2. Sync live Metaculus API endpoints (public metadata or authenticated medians)
  const syncLogs = [];
  if (!args.skipNetwork) {
    for (const forecast of forecasts) {
      const qid = forecast.liveMeta?.questionId;
      if (!qid) continue;
      const live = await syncMetaculusQuestion(qid);
      if (live.ok) {
        forecast.liveMeta = {
          ...forecast.liveMeta,
          forecasters: live.forecasters ?? forecast.liveMeta.forecasters,
          status: live.status ?? forecast.liveMeta.status,
          lastSyncedAt: new Date().toISOString(),
          sourceMode: live.sourceMode,
        };
        if (live.medianDate) forecast.medianDate = live.medianDate;
        if (live.earlyDate) forecast.earlyDate = live.earlyDate;
        if (live.lateDate) forecast.lateDate = live.lateDate;
        syncLogs.push(
          `Metaculus Q${qid}: ok (${live.sourceMode}, forecasters=${live.forecasters ?? 'n/a'})`
        );
      } else {
        syncLogs.push(`Metaculus Q${qid}: fallback (${live.error})`);
      }
    }
  } else {
    syncLogs.push('Network sync skipped (--skip-network)');
  }

  // 3. Recompute deterministic AGI countdown
  const computed = computeAgiCountdown({
    conditions,
    forecasts,
    asOfDate: args.asOf,
    internalBlend: 0.7,
  });

  const previousP50 = prevState?.p50Days ?? changelog[0]?.p50Days ?? computed.p50Days;
  const deltaFromPreviousDays = computed.p50Days - previousP50;

  // Keep latest changelog entry synced if same date & no new note, or prepend a new entry if shifted/annotated
  let changelogUpdated = false;
  if (changelog.length > 0 && changelog[0].date === args.asOf && !args.note) {
    const prevEntryP50 = changelog[1]?.p50Days ?? computed.p50Days;
    changelog[0].p50Days = computed.p50Days;
    changelog[0].p15Days = computed.p15Days;
    changelog[0].p80Days = computed.p80Days;
    changelog[0].deltaDays = computed.p50Days - prevEntryP50;
    changelogUpdated = true;
  } else if (args.note || Math.abs(deltaFromPreviousDays) >= 5) {
    changelog.unshift({
      date: args.asOf,
      p50Days: computed.p50Days,
      p15Days: computed.p15Days,
      p80Days: computed.p80Days,
      deltaDays: deltaFromPreviousDays,
      event: args.eventTitle || (conditionsChanged ? '成熟度参数更新与倒计时重算' : '外部预测与时间基准自动刷新'),
      summary:
        args.note ||
        `基于 ${args.asOf} 最新外部预测与 8 维关键路径重算，基准倒计时调整 ${deltaFromPreviousDays >= 0 ? '+' : ''}${deltaFromPreviousDays} 天。`,
    });
    changelogUpdated = true;
  }

  const nextState = {
    ...computed,
    deltaFromPreviousDays: changelog[0]?.deltaDays ?? deltaFromPreviousDays,
    lastUpdatedIso: new Date().toISOString(),
    syncLogs,
  };

  console.log('\n=== AGI Horizon Observatory · Recompute Summary ===');
  console.log(`As-of date       : ${nextState.asOfDate}`);
  console.log(`P50 Baseline     : ${nextState.p50Days} days (target ${nextState.targetDates.p50})`);
  console.log(`P15 Fastest Path : ${nextState.p15Days} days (target ${nextState.targetDates.p15})`);
  console.log(`P80 Conservative : ${nextState.p80Days} days (target ${nextState.targetDates.p80})`);
  console.log(`Composite Score  : ${nextState.compositeReadiness} / ${nextState.compositeThreshold}`);
  console.log(`Critical Path    : ${nextState.criticalPathConditionName} (${nextState.criticalPathYears} yrs)`);
  console.log(`Sync logs        : ${syncLogs.join(' | ')}`);

  if (args.dryRun) {
    console.log('\n[dry-run] No files written.');
    return;
  }

  if (conditionsChanged) {
    await writeJson('conditions.json', conditions);
  }
  await writeJson('forecasts.json', forecasts);
  if (changelogUpdated) {
    await writeJson('changelog.json', changelog);
  }
  await writeJson('agi-state.json', nextState);
  console.log('\n[ok] Updated data/agi-state.json, data/forecasts.json' + (changelogUpdated ? ', data/changelog.json' : '') + (conditionsChanged ? ', data/conditions.json' : ''));
}

main().catch((err) => {
  console.error('[error]', err);
  process.exit(1);
});
