/**
 * AGI Horizon Observatory - Deterministic Countdown Engine
 * Shared by both the React web application and the Node.js CLI auto-updater.
 *
 * Mathematical Model:
 * 1. Each of the 8 AGI maturity conditions i has:
 *    - assessed score s_i in [0, 100], recorded on date `assessedAt`
 *    - AGI threshold tau_i (typically 88..95)
 *    - weight w_i (user-adjustable in sensitivity panel)
 *    - annual progress velocities: v_fast, v_base, v_slow (points/year)
 *    - elapsed years since assessment: e_i = (asOfDate - assessedAt) / 365.25
 *    - remaining years for scenario k: T_i(k) = max(0, (tau_i - s_i) / v_i(k) - e_i)
 *    Progress is assumed to continue at the scenario velocity after assessment, so the
 *    projected arrival date stays fixed and the countdown ticks down one day per day
 *    until a condition is re-scored.
 *
 * 2. Internal Critical-Path Horizon (Translation-Equivariant Bottleneck Model):
 *    - Weighted Log-Sum-Exp (SoftMax, beta = 0.8 yr^-1) amplifies bottlenecks while preserving
 *      exact translation equivariance (SoftMax(T - e) === SoftMax(T) - e), so target dates stay
 *      strictly invariant as calendar days pass without re-scoring:
 *        SoftMax(k) = (1 / beta) * ln( sum( w_norm_i * exp(beta * T_i(k)) ) )
 *    - Hard bottleneck anchor:
 *        T_max(k) = max_i( T_i(k) )  [among conditions with w_i > 0]
 *    - Internal model years:
 *        T_internal(k) = 0.65 * SoftMax(k) + 0.35 * T_max(k)
 *
 * 3. External Forecast Calibration Anchor:
 *    - Weighted combination of external benchmark target dates (Metaculus Q3479, Metaculus Q5121,
 *      METR time-horizon extrapolation, and frontier lab consensus) relative to `asOfDate`.
 *
 * 4. Final Blended Countdown (default 70% Internal Model + 30% External Calibration):
 *    - P50 (Baseline Consensus): T_final(base)
 *    - P15 (Fastest Plausible Path): T_final(fast)
 *    - P80 (Conservative Upper Bound): T_final(slow)
 */

const MS_PER_DAY = 86400 * 1000;
const DAYS_PER_YEAR = 365.25;

export function parseIsoDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function formatIsoDate(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

export function addDays(isoDate, days) {
  const base = parseIsoDate(isoDate);
  return formatIsoDate(new Date(base.getTime() + Math.round(days) * MS_PER_DAY));
}

export function diffDays(fromIso, toIso) {
  return (parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime()) / MS_PER_DAY;
}

export function computeConditionHorizons(
  conditions,
  weightOverrides = {},
  velocityMultiplier = 1,
  asOfDate = null
) {
  const activeWeights = conditions.map((c) => {
    const raw = weightOverrides[c.id] !== undefined ? weightOverrides[c.id] : c.weight;
    return Math.max(0, Number(raw) || 0);
  });
  const totalWeight = activeWeights.reduce((acc, w) => acc + w, 0) || 1;

  return conditions.map((c, idx) => {
    const normalizedWeight = activeWeights[idx] / totalWeight;
    const gap = Math.max(0, c.threshold - c.score);
    const vFast = Math.max(0.5, c.fastVelocity * velocityMultiplier);
    const vBase = Math.max(0.5, c.annualVelocity * velocityMultiplier);
    const vSlow = Math.max(0.5, c.slowVelocity * velocityMultiplier);

    const elapsedYears =
      asOfDate && c.assessedAt ? Math.max(0, diffDays(c.assessedAt, asOfDate) / DAYS_PER_YEAR) : 0;

    const fastYears = Math.max(0, gap / vFast - elapsedYears);
    const baseYears = Math.max(0, gap / vBase - elapsedYears);
    const slowYears = Math.max(0, gap / vSlow - elapsedYears);
    const projectedScore = Math.min(c.threshold, c.score + vBase * elapsedYears);

    return {
      id: c.id,
      name: c.name,
      shortName: c.shortName,
      category: c.category,
      score: c.score,
      projectedScore: Number(projectedScore.toFixed(1)),
      threshold: c.threshold,
      gap,
      progressRatio: Math.min(1, projectedScore / c.threshold),
      weight: activeWeights[idx],
      normalizedWeight,
      fastYears: Number(fastYears.toFixed(2)),
      baseYears: Number(baseYears.toFixed(2)),
      slowYears: Number(slowYears.toFixed(2)),
      baseDays: Math.round(baseYears * DAYS_PER_YEAR),
      fastDays: Math.round(fastYears * DAYS_PER_YEAR),
      slowDays: Math.round(slowYears * DAYS_PER_YEAR),
      isHardBottleneck: false,
    };
  });
}

export function computeExternalCalibration(forecasts, asOfDate) {
  const anchored = forecasts.filter((f) => f.calibrationWeight > 0);
  const totalW = anchored.reduce((acc, f) => acc + f.calibrationWeight, 0) || 1;

  let p50Days = 0;
  let p15Days = 0;
  let p80Days = 0;

  for (const f of anchored) {
    const w = f.calibrationWeight / totalW;
    const medianD = Math.max(0, diffDays(asOfDate, f.medianDate));
    const earlyD = Math.min(medianD, Math.max(0, diffDays(asOfDate, f.earlyDate)));
    const lateD = Math.max(medianD, diffDays(asOfDate, f.lateDate));
    p50Days += w * medianD;
    p15Days += w * earlyD;
    p80Days += w * lateD;
  }

  return {
    p50Days: Math.round(p50Days),
    p15Days: Math.round(p15Days),
    p80Days: Math.round(p80Days),
    p50Years: Number((p50Days / DAYS_PER_YEAR).toFixed(2)),
    p15Years: Number((p15Days / DAYS_PER_YEAR).toFixed(2)),
    p80Years: Number((p80Days / DAYS_PER_YEAR).toFixed(2)),
  };
}

export function computeAgiCountdown({
  conditions,
  forecasts,
  asOfDate,
  weightOverrides = {},
  internalBlend = 0.7,
  velocityMultiplier = 1,
}) {
  const details = computeConditionHorizons(conditions, weightOverrides, velocityMultiplier, asOfDate);
  const activeDetails = details.filter((d) => d.weight > 0);
  const pool = activeDetails.length > 0 ? activeDetails : details;

  const maxOf = (key) => Math.max(...pool.map((d) => d[key]));

  // Numerically stable, translation-equivariant weighted Log-Sum-Exp (beta = 0.8 yr^-1)
  const BETA = 0.8;
  const softMax = (key) => {
    const m = maxOf(key);
    const sumExp = pool.reduce(
      (acc, d) => acc + d.normalizedWeight * Math.exp(BETA * (d[key] - m)),
      0
    );
    return Math.max(0, m + Math.log(Math.max(1e-12, sumExp)) / BETA);
  };

  const internalBaseYears = 0.65 * softMax('baseYears') + 0.35 * maxOf('baseYears');
  const internalFastYears = 0.65 * softMax('fastYears') + 0.35 * maxOf('fastYears');
  const internalSlowYears = 0.65 * softMax('slowYears') + 0.35 * maxOf('slowYears');

  const internalP50Days = Math.round(internalBaseYears * DAYS_PER_YEAR);
  const internalP15Days = Math.round(internalFastYears * DAYS_PER_YEAR);
  const internalP80Days = Math.round(internalSlowYears * DAYS_PER_YEAR);

  const external = computeExternalCalibration(forecasts, asOfDate);

  const blend = Math.min(1, Math.max(0, internalBlend));
  // Ordering P15 <= P50 <= P80 is guaranteed by construction; min/max only guard rounding.
  const p50Days = Math.max(0, Math.round(blend * internalP50Days + (1 - blend) * external.p50Days));
  const p15Days = Math.max(0, Math.min(p50Days, Math.round(blend * internalP15Days + (1 - blend) * external.p15Days)));
  const p80Days = Math.max(p50Days, Math.round(blend * internalP80Days + (1 - blend) * external.p80Days));

  // Mark the slowest active condition as the critical-path bottleneck
  let slowest = pool[0];
  for (const item of pool) {
    if (item.baseYears > slowest.baseYears) {
      slowest = item;
    }
  }
  for (const item of details) {
    item.isHardBottleneck = item.id === slowest.id;
  }

  const compositeReadiness = Number(
    details.reduce((acc, d) => acc + d.normalizedWeight * d.projectedScore, 0).toFixed(1)
  );
  const compositeThreshold = Number(
    details.reduce((acc, d) => acc + d.normalizedWeight * d.threshold, 0).toFixed(1)
  );

  return {
    asOfDate,
    p50Days,
    p15Days,
    p80Days,
    targetDates: {
      p50: addDays(asOfDate, p50Days),
      p15: addDays(asOfDate, p15Days),
      p80: addDays(asOfDate, p80Days),
    },
    compositeReadiness,
    compositeThreshold,
    criticalPathConditionId: slowest.id,
    criticalPathConditionName: slowest.name,
    criticalPathYears: slowest.baseYears,
    internalModel: {
      p50Days: internalP50Days,
      p15Days: internalP15Days,
      p80Days: internalP80Days,
      p50Years: Number(internalBaseYears.toFixed(2)),
    },
    externalCalibration: external,
    calibrationBlend: {
      internalWeight: blend,
      externalWeight: Number((1 - blend).toFixed(2)),
    },
    conditionBreakdown: details,
  };
}
