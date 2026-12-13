#!/usr/bin/env node
/**
 * AGI Horizon Observatory - Dynamic Data Updater & Countdown Recomputer
 *
 * Usage:
 *   node scripts/update-agi-data.mjs
 *   node scripts/update-agi-data.mjs --dry-run
 *   node scripts/update-agi-data.mjs --set-condition continual-learning=54 --note "突破在线权重更新范式"
 *   node scripts/update-agi-data.mjs --as-of 2027-01-15 --event "月度例行重算" --note "..."
 *
 * Semantics:
 *   - Re-scoring a condition (--set-condition) resets its `assessedAt` to the as-of date.
 *   - Changelog `deltaDays` is the shift of the projected P50 arrival DATE versus the
 *     previous entry (negative = arrival pulled earlier). Natural day-by-day countdown
 *     never counts as a shift.
 *   - forecast-history.json keeps every milestone; automatic snapshots without a real
 *     shift roll forward in place instead of appending a point per day.
 *
 * Optional environment variable:
 *   METACULUS_API_TOKEN - If provided, pulls live community median/bounds from Metaculus Q3479 & Q5121.
 *                         Without a token, only public metadata (forecaster counts & status) is synced.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeAgiCountdown, diffDays } from '../shared/agi-engine.mjs';
import { collectLiveSignals } from './collect-live-signals.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const SHIFT_THRESHOLD_DAYS = 5;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function todayUtcIso() {
  return new Date().toISOString().slice(0, 10);
}

function parseArgs(argv) {
  const args = {
    dryRun: false,
    skipNetwork: false,
    asOf: todayUtcIso(),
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

  if (!ISO_DATE_RE.test(args.asOf) || Number.isNaN(Date.parse(args.asOf))) {
    throw new Error(`Invalid --as-of date: "${args.asOf}" (expected YYYY-MM-DD)`);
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

/**
 * Metaculus continuous-question aggregations are reported on a normalized [0, 1]
 * internal scale. Convert to a Unix timestamp using the question's scaling block
 * (linear when zero_point is null, logarithmic otherwise).
 */
function unscaleMetaculusValue(x, scaling) {
  if (typeof x !== 'number' || !Number.isFinite(x)) return null;
  const min = scaling?.range_min;
  const max = scaling?.range_max;
  if (typeof min !== 'number' || typeof max !== 'number') return null;
  // Already an absolute timestamp
  if (x > 1e6) return x;
  const zero = scaling?.zero_point;
  if (typeof zero === 'number' && Number.isFinite(zero)) {
    const derivRatio = (max - zero) / (min - zero);
    if (derivRatio > 0 && Math.abs(derivRatio - 1) > 1e-9) {
      return min + ((max - min) * (Math.pow(derivRatio, x) - 1)) / (derivRatio - 1);
    }
  }
  return min + x * (max - min);
}

function timestampToIsoDate(ts) {
  if (typeof ts !== 'number' || !Number.isFinite(ts)) return null;
  const d = new Date(ts * 1000);
  const year = d.getUTCFullYear();
  // Sanity window: anything outside is treated as a parsing error, not a forecast.
  if (year < 2020 || year > 2150) return null;
  return d.toISOString().slice(0, 10);
}

async function syncMetaculusQuestion(questionId) {
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'AGI-Horizon-Observatory/1.1',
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

    const pick = (arr) => timestampToIsoDate(unscaleMetaculusValue(arr?.[0], q.scaling));
    const medianDate = pick(agg?.centers);
    const earlyDate = pick(agg?.interval_lower_bounds);
    const lateDate = pick(agg?.interval_upper_bounds);
    const ordered =
      medianDate && earlyDate && lateDate && earlyDate <= medianDate && medianDate <= lateDate;

    return {
      ok: true,
      questionId,
      forecasters: payload.nr_forecasters ?? null,
      status: payload.status ?? 'open',
      medianDate: ordered ? medianDate : null,
      earlyDate: ordered ? earlyDate : null,
      lateDate: ordered ? lateDate : null,
      sourceMode: ordered ? 'live-authenticated' : 'public-metadata',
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

function signed(n) {
  return `${n > 0 ? '+' : ''}${n}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [conditions, forecasts, changelog, history] = await Promise.all([
    readJson('conditions.json'),
    readJson('forecasts.json'),
    readJson('changelog.json'),
    readJson('forecast-history.json'),
  ]);

  // 1. Apply any CLI condition score updates (re-scoring resets assessedAt)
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
    console.log(`[update] Condition ${target.id}: ${target.score} -> ${upd.score} (assessedAt ${args.asOf})`);
    target.score = upd.score;
    target.assessedAt = args.asOf;
    conditionsChanged = true;
  }

  // 2. Sync live Metaculus API endpoints + structured public feeds (RSS, HuggingFace, Epoch, SWE-bench)
  const syncLogs = [];
  let liveSignals = null;
  if (!args.skipNetwork) {
    const [, collectedSignals] = await Promise.all([
      Promise.all(
        forecasts.map(async (forecast) => {
          const qid = forecast.liveMeta?.questionId;
          if (!qid) return;
          const live = await syncMetaculusQuestion(qid);
          if (live.ok) {
            forecast.liveMeta = {
              ...forecast.liveMeta,
              forecasters: live.forecasters ?? forecast.liveMeta.forecasters,
              status: live.status ?? forecast.liveMeta.status,
              lastSyncedAt: new Date().toISOString(),
              sourceMode: live.sourceMode,
            };
            if (live.medianDate) {
              forecast.medianDate = live.medianDate;
              forecast.earlyDate = live.earlyDate;
              forecast.lateDate = live.lateDate;
            }
            syncLogs.push(
              `Metaculus Q${qid}: ok (${live.sourceMode}, forecasters=${live.forecasters ?? 'n/a'})`
            );
          } else {
            syncLogs.push(`Metaculus Q${qid}: fallback (${live.error})`);
          }
        })
      ),
      collectLiveSignals().catch((err) => {
        syncLogs.push(`LiveSignals: fallback (${err instanceof Error ? err.message : String(err)})`);
        return null;
      }),
    ]);

    if (collectedSignals) {
      liveSignals = collectedSignals;
      const okFeeds = collectedSignals.sources.filter((s) => s.status === 'ok').length;
      syncLogs.push(`LiveFeeds: ${okFeeds}/${collectedSignals.sources.length} ok`);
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
  const newTarget = computed.targetDates.p50;

  // 4. Changelog: delta = shift of projected P50 arrival date vs previous entry
  const latest = changelog[0];
  const sameDay = latest && latest.date === args.asOf;
  const reference = sameDay ? changelog[1] : latest;
  const shiftDays = reference?.targetP50 ? Math.round(diffDays(reference.targetP50, newTarget)) : 0;

  const entryPayload = {
    date: args.asOf,
    p50Days: computed.p50Days,
    p15Days: computed.p15Days,
    p80Days: computed.p80Days,
    targetP50: computed.targetDates.p50,
    targetP15: computed.targetDates.p15,
    targetP80: computed.targetDates.p80,
    deltaDays: reference ? shiftDays : 0,
    backcast: false,
  };

  let changelogUpdated = false;
  if (sameDay) {
    Object.assign(latest, entryPayload, {
      ...(args.eventTitle ? { event: args.eventTitle } : {}),
      ...(args.note ? { summary: args.note } : {}),
    });
    changelogUpdated = true;
  } else if (args.note || args.eventTitle || conditionsChanged || Math.abs(shiftDays) >= SHIFT_THRESHOLD_DAYS) {
    changelog.unshift({
      ...entryPayload,
      event:
        args.eventTitle ||
        (conditionsChanged ? '成熟度参数更新与倒计时重算' : '外部预测变化触发重算'),
      summary:
        args.note ||
        `基于 ${args.asOf} 最新外部预测与 8 维关键路径重算，预测抵达日较上期 ${signed(shiftDays)} 天（${newTarget}）。`,
    });
    changelogUpdated = true;
  }

  const nextState = {
    ...computed,
    deltaFromPreviousDays: changelog[0]?.deltaDays ?? 0,
    lastUpdatedIso: new Date().toISOString(),
    syncLogs,
  };

  // 5. forecast-history.json: keep milestones, roll automatic snapshots forward in place
  const q5121 = forecasts.find((f) => f.id === 'metaculus-q5121');
  const q3479 = forecasts.find((f) => f.id === 'metaculus-q3479');
  const labConsensus = forecasts.find((f) => f.id === 'lab-leaders-consensus');
  const hasAnnotation = Boolean(args.note || args.eventTitle || conditionsChanged);

  const historyPoint = {
    date: args.asOf,
    metaculus5121: q5121?.medianDate ?? null,
    metaculus5121Low: q5121?.earlyDate ?? null,
    metaculus5121High: q5121?.lateDate ?? null,
    metaculus3479: q3479?.medianDate ?? null,
    labLeaders: labConsensus?.medianDate ?? null,
    modelP50: computed.targetDates.p50,
    modelP15: computed.targetDates.p15,
    modelP80: computed.targetDates.p80,
    backcast: false,
    auto: !hasAnnotation,
    milestoneZh:
      args.eventTitle || (conditionsChanged ? '成熟度参数更新与倒计时重算' : '每日观测快照'),
    milestoneEn:
      args.eventTitle ||
      (conditionsChanged ? 'Maturity Parameter Update & Recalculation' : 'Daily Observatory Snapshot'),
    noteZh:
      args.note ||
      `基准 P50 剩余 ${computed.p50Days} 天（预计抵达 ${computed.targetDates.p50}），最慢关键短板：${computed.criticalPathConditionName}。`,
    noteEn:
      args.note ||
      `Baseline P50: ${computed.p50Days} days remaining (projected arrival ${computed.targetDates.p50}).`,
  };

  const lastPoint = history[history.length - 1];
  const existingIdx = history.findIndex((p) => p.date === args.asOf);
  const lastShift = lastPoint?.modelP50 ? Math.abs(diffDays(lastPoint.modelP50, newTarget)) : Infinity;

  if (existingIdx >= 0) {
    const prev = history[existingIdx];
    history[existingIdx] = {
      ...prev,
      ...historyPoint,
      auto: prev.auto === false ? false : historyPoint.auto,
      milestoneZh: hasAnnotation ? historyPoint.milestoneZh : prev.milestoneZh,
      milestoneEn: hasAnnotation ? historyPoint.milestoneEn : prev.milestoneEn,
      noteZh: hasAnnotation ? historyPoint.noteZh : prev.noteZh,
      noteEn: hasAnnotation ? historyPoint.noteEn : prev.noteEn,
    };
  } else if (!hasAnnotation && lastPoint?.auto && lastShift < SHIFT_THRESHOLD_DAYS) {
    history[history.length - 1] = historyPoint;
  } else {
    history.push(historyPoint);
    history.sort((a, b) => a.date.localeCompare(b.date));
  }

  console.log('\n=== AGI Horizon Observatory · Recompute Summary ===');
  console.log(`As-of date       : ${nextState.asOfDate}`);
  console.log(`P50 Baseline     : ${nextState.p50Days} days (target ${nextState.targetDates.p50})`);
  console.log(`P15 Fastest Path : ${nextState.p15Days} days (target ${nextState.targetDates.p15})`);
  console.log(`P80 Conservative : ${nextState.p80Days} days (target ${nextState.targetDates.p80})`);
  console.log(`Target shift     : ${signed(shiftDays)} days vs previous changelog entry`);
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
  await writeJson('forecast-history.json', history);
  await writeJson('agi-state.json', nextState);
  if (liveSignals) {
    await writeJson('live-signals.json', liveSignals);
  }
  console.log(
    '\n[ok] Updated data/agi-state.json, data/forecasts.json, data/forecast-history.json' +
      (liveSignals ? ', data/live-signals.json' : '') +
      (changelogUpdated ? ', data/changelog.json' : '') +
      (conditionsChanged ? ', data/conditions.json' : '')
  );
}

main().catch((err) => {
  console.error('[error]', err instanceof Error ? err.message : err);
  process.exit(1);
});
