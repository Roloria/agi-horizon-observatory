import React, { useMemo, useRef, useState } from 'react';
import type { ForecastHistoryPoint } from '../types/data';
import type { Lang } from '../i18n/enData';

interface HistoricalTrajectorySectionProps {
  history: ForecastHistoryPoint[];
  liveP50Date: string;
  liveP15Date: string;
  liveP80Date: string;
  lang: Lang;
}

type RangeWindow = 'all' | 'llm' | 'observatory';
type YAxisMode = 'arrivalYear' | 'remainingYears';

interface SeriesVisibility {
  model: boolean;
  q5121: boolean;
  q3479: boolean;
  leaders: boolean;
}

function toDecYear(iso: string | null): number | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return y + ((m || 1) - 1) / 12 + ((d || 1) - 1) / 365.25;
}

function formatYearMonth(iso: string | null): string {
  if (!iso) return '--';
  return iso.slice(0, 7);
}

function yearsBetween(fromIso: string, toIso: string | null): number | null {
  const a = toDecYear(fromIso);
  const b = toDecYear(toIso);
  if (a === null || b === null) return null;
  return Math.max(0, b - a);
}

const COPY = {
  zh: {
    title: 'AGI 历史预测轨迹图（2020 至 2026）',
    subtitle:
      '复刻 Metaculus 经典时间线追踪视角：纵轴展示各时期预测的 AGI 抵达年份，斜向虚线代表“现实时间线（y = x）”，曲线与斜线相交即意味着 AGI 抵达（0 天）。移动鼠标或点击时间轴节点查看历史转折事件。',
    rangeAll: '全部历史 (2020–2026)',
    rangeLlm: '大模型时代 (2022–2026)',
    rangeObs: '本观测站周期 (2025–2026)',
    modeYear: '预计抵达年份',
    modeRem: '当时剩余年数',
    seriesModel: '本观测站模型（P50 + P15–P80 区间）',
    seriesQ5121: 'Metaculus Q5121（通用 AI + IQR）',
    seriesQ3479: 'Metaculus Q3479（弱通用 AI）',
    seriesLeaders: '前沿实验室领袖共识',
    presentDiagonal: '现实时间线 (y = x · 0 天抵达)',
    snapshotLabel: '历史观测节点',
    backcastTag: '回溯估算',
    liveTag: '实测快照',
    horizonPrefix: '距当时',
    yearsUnit: '年',
    notLaunched: '尚未建站',
    yLabelYear: '预测抵达年份',
    yLabelRem: '距当时剩余年数',
    hint: '注：2020 至 2026 Q3 的轨迹节点为依据 Metaculus 公开历史记录与模型回推重建的回溯估算；2026-12-12 起为每日自动滚动或事件触发追加的实测快照（data/forecast-history.json）。支持鼠标滑过、触屏拖动或键盘左右方向键回溯。',
  },
  en: {
    title: 'Historical AGI Forecast Trajectory (2020–2026)',
    subtitle:
      'Inspired by Metaculus community time-series tracking: the Y-axis tracks the predicted arrival year across time, while the diagonal dashed line represents the Present-Day Line (y = x). Where a curve meets the diagonal, AGI arrives (Day 0). Hover or tap any milestone to scrub through history.',
    rangeAll: 'Full History (2020–2026)',
    rangeLlm: 'LLM Era (2022–2026)',
    rangeObs: 'Observatory Era (2025–2026)',
    modeYear: 'Predicted Year',
    modeRem: 'Years Remaining',
    seriesModel: 'Observatory Model (P50 + P15–P80 Band)',
    seriesQ5121: 'Metaculus Q5121 (General AI + IQR)',
    seriesQ3479: 'Metaculus Q3479 (Weakly General AI)',
    seriesLeaders: 'Frontier Lab Leaders Consensus',
    presentDiagonal: 'Present-Day Diagonal (y = x · Arrival)',
    snapshotLabel: 'Observation Point',
    backcastTag: 'Backcast',
    liveTag: 'Live Snapshot',
    horizonPrefix: 'Horizon:',
    yearsUnit: 'yrs',
    notLaunched: 'Pre-launch',
    yLabelYear: 'Predicted Arrival Year',
    yLabelRem: 'Years Remaining From Date',
    hint: 'Note: Points from 2020 through Q3 2026 are reconstructed historical medians and model backcasts; entries from 2026-12-12 onward are live observatory snapshots stored in data/forecast-history.json. Scrub with mouse, touch, or Left/Right arrow keys.',
  },
} as const;

const LANDMARK_LABELS: Record<string, { zh: string; en: string; minSpan?: boolean }> = {
  '2020-09-01': { zh: 'GPT-3', en: 'GPT-3' },
  '2022-12-15': { zh: 'ChatGPT', en: 'ChatGPT' },
  '2023-04-15': { zh: 'GPT-4', en: 'GPT-4' },
  '2024-10-01': { zh: 'o1', en: 'o1' },
  '2025-02-01': { zh: 'DeepSeek-R1', en: 'DeepSeek-R1' },
  '2026-06-15': { zh: 'METR 16h', en: 'METR 16h', minSpan: true },
  '2026-12-12': { zh: 'GPT-6 / Claude 5', en: 'GPT-6 / Claude 5' },
};

export const HistoricalTrajectorySection: React.FC<HistoricalTrajectorySectionProps> = ({
  history,
  liveP50Date,
  liveP15Date,
  liveP80Date,
  lang,
}) => {
  const t = COPY[lang];
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [range, setRange] = useState<RangeWindow>('all');
  const [yMode, setYMode] = useState<YAxisMode>('arrivalYear');
  const [visible, setVisible] = useState<SeriesVisibility>({
    model: true,
    q5121: true,
    q3479: true,
    leaders: true,
  });

  // Sync the latest observation point with live interactive sensitivity weights
  const mergedHistory = useMemo(() => {
    return history.map((pt, idx) => {
      if (idx === history.length - 1) {
        return {
          ...pt,
          modelP50: liveP50Date,
          modelP15: liveP15Date,
          modelP80: liveP80Date,
        };
      }
      return pt;
    });
  }, [history, liveP50Date, liveP15Date, liveP80Date]);

  const filtered = useMemo(() => {
    if (range === 'llm') {
      return mergedHistory.filter((p) => p.date >= '2022-05-01');
    }
    if (range === 'observatory') {
      return mergedHistory.filter((p) => p.date >= '2025-09-01');
    }
    return mergedHistory;
  }, [mergedHistory, range]);

  const [activeDate, setActiveDate] = useState<string>(
    mergedHistory[mergedHistory.length - 1]?.date ?? '2026-12-12'
  );

  const activePoint = useMemo(() => {
    const found = filtered.find((p) => p.date === activeDate);
    return found ?? filtered[filtered.length - 1] ?? mergedHistory[mergedHistory.length - 1];
  }, [filtered, activeDate, mergedHistory]);

  // SVG Geometry
  const width = 980;
  const height = 400;
  const pad = { top: 28, right: 32, bottom: 52, left: 62 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xValues = filtered.map((p) => toDecYear(p.date) ?? 2026);
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  const spanX = Math.max(0.25, maxX - minX);

  // Compute value extractor for either Y-axis mode
  const valOf = (pt: ForecastHistoryPoint, iso: string | null): number | null => {
    if (!iso) return null;
    if (yMode === 'arrivalYear') return toDecYear(iso);
    return yearsBetween(pt.date, iso);
  };

  // Compute Y-axis bounds dynamically based on zoom window & visible series
  const { minY, maxY, yTicks } = useMemo(() => {
    const vals: number[] = [];
    for (const pt of filtered) {
      if (visible.q5121) {
        const v = valOf(pt, pt.metaculus5121);
        const lo = valOf(pt, pt.metaculus5121Low);
        const hi = valOf(pt, pt.metaculus5121High);
        if (v !== null) vals.push(v);
        if (lo !== null) vals.push(lo);
        // Cap extreme 2078 upper IQR so core medians remain legible
        if (hi !== null) vals.push(Math.min(hi, yMode === 'arrivalYear' ? 2060 : 38));
      }
      if (visible.q3479) {
        const v = valOf(pt, pt.metaculus3479);
        if (v !== null) vals.push(v);
      }
      if (visible.leaders) {
        const v = valOf(pt, pt.labLeaders);
        if (v !== null) vals.push(v);
      }
      if (visible.model) {
        const v = valOf(pt, pt.modelP50);
        const lo = valOf(pt, pt.modelP15);
        const hi = valOf(pt, pt.modelP80);
        if (v !== null) vals.push(v);
        if (lo !== null) vals.push(lo);
        if (hi !== null) vals.push(hi);
      }
    }

    if (yMode === 'arrivalYear') {
      const loRaw = Math.min(minX, ...(vals.length ? vals : [2026]));
      const hiRaw = Math.max(2034, ...(vals.length ? vals : [2036]));
      const loBound = Math.floor(loRaw);
      const step = hiRaw - loBound > 24 ? 5 : hiRaw - loBound > 12 ? 2 : 1;
      const hiBound = Math.ceil((hiRaw + 0.5) / step) * step;
      const ticks: number[] = [];
      for (let y = Math.ceil(loBound / step) * step; y <= hiBound; y += step) {
        ticks.push(y);
      }
      return { minY: loBound, maxY: hiBound, yTicks: ticks };
    } else {
      const hiRaw = Math.max(6, ...(vals.length ? vals : [12]));
      const step = hiRaw > 24 ? 5 : hiRaw > 12 ? 3 : 2;
      const hiBound = Math.ceil((hiRaw + 0.5) / step) * step;
      const ticks: number[] = [];
      for (let y = 0; y <= hiBound; y += step) {
        ticks.push(y);
      }
      return { minY: 0, maxY: hiBound, yTicks: ticks };
    }
  }, [filtered, visible, yMode, minX]);

  const xOf = (decYear: number) => pad.left + ((decYear - minX) / spanX) * plotW;
  const yOf = (val: number) => {
    const clamped = Math.max(minY, Math.min(maxY, val));
    return pad.top + plotH - ((clamped - minY) / Math.max(0.5, maxY - minY)) * plotH;
  };

  // Build SVG path strings
  const buildPath = (getter: (pt: ForecastHistoryPoint) => string | null) => {
    const segments: string[] = [];
    let started = false;
    for (const pt of filtered) {
      const xv = toDecYear(pt.date);
      const yv = valOf(pt, getter(pt));
      if (xv === null || yv === null) {
        started = false;
        continue;
      }
      segments.push(`${started ? 'L' : 'M'} ${xOf(xv).toFixed(1)} ${yOf(yv).toFixed(1)}`);
      started = true;
    }
    return segments.join(' ');
  };

  const buildBand = (
    lowGetter: (pt: ForecastHistoryPoint) => string | null,
    highGetter: (pt: ForecastHistoryPoint) => string | null
  ) => {
    const upper: string[] = [];
    const lower: string[] = [];
    for (const pt of filtered) {
      const xv = toDecYear(pt.date);
      const lo = valOf(pt, lowGetter(pt));
      const hi = valOf(pt, highGetter(pt));
      if (xv === null || lo === null || hi === null) continue;
      const xStr = xOf(xv).toFixed(1);
      upper.push(`${xStr},${yOf(hi).toFixed(1)}`);
      lower.unshift(`${xStr},${yOf(lo).toFixed(1)}`);
    }
    if (upper.length < 2) return '';
    return [...upper, ...lower].join(' ');
  };

  const q5121Path = buildPath((p) => p.metaculus5121);
  const q5121Band = buildBand((p) => p.metaculus5121Low, (p) => p.metaculus5121High);
  const q3479Path = buildPath((p) => p.metaculus3479);
  const leadersPath = buildPath((p) => p.labLeaders);
  const modelPath = buildPath((p) => p.modelP50);
  const modelBand = buildBand((p) => p.modelP15, (p) => p.modelP80);

  // X-axis year ticks
  const xTicks = useMemo(() => {
    const startY = Math.ceil(minX);
    const endY = Math.floor(maxX);
    const out: Array<{ x: number; label: string }> = [];
    if (range === 'observatory') {
      for (const pt of filtered) {
        const xv = toDecYear(pt.date);
        if (xv !== null) out.push({ x: xOf(xv), label: pt.date.slice(0, 7) });
      }
      return out;
    }
    for (let yr = startY; yr <= endY; yr += 1) {
      out.push({ x: xOf(yr), label: String(yr) });
    }
    return out;
  }, [minX, maxX, range, filtered]);

  // Pointer scrubbing handler
  const handlePointerScrub = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || filtered.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * width;
    let closest = filtered[0];
    let bestDist = Infinity;
    for (const pt of filtered) {
      const xv = toDecYear(pt.date);
      if (xv === null) continue;
      const dist = Math.abs(xOf(xv) - relX);
      if (dist < bestDist) {
        bestDist = dist;
        closest = pt;
      }
    }
    setActiveDate(closest.date);
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (filtered.length === 0) return;
    const curIdx = Math.max(
      0,
      filtered.findIndex((p) => p.date === activePoint.date)
    );
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveDate(filtered[Math.max(0, curIdx - 1)].date);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveDate(filtered[Math.min(filtered.length - 1, curIdx + 1)].date);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveDate(filtered[0].date);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveDate(filtered[filtered.length - 1].date);
    }
  };

  const activeX = xOf(toDecYear(activePoint.date) ?? maxX);

  const toggleSeries = (key: keyof SeriesVisibility) => {
    setVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.model && !next.q5121 && !next.q3479 && !next.leaders) return prev;
      return next;
    });
  };

  const renderMetricPill = (
    label: string,
    color: string,
    targetIso: string | null,
    rangeLow?: string | null,
    rangeHigh?: string | null
  ) => {
    const rem = yearsBetween(activePoint.date, targetIso);
    return (
      <div className="flex flex-col">
        <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--ink-muted)]">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: color }} />
          {label}
        </span>
        {targetIso ? (
          <div className="mt-0.5 tabular-nums">
            <span className="text-[16px] font-semibold text-[var(--ink-primary)]">
              {formatYearMonth(targetIso)}
            </span>
            {rem !== null && (
              <span className="ml-1.5 text-[13px] text-[var(--ink-secondary)]">
                ({rem.toFixed(1)} {t.yearsUnit})
              </span>
            )}
            {rangeLow && rangeHigh && (
              <span className="block text-[12.5px] text-[var(--ink-muted)]">
                {formatYearMonth(rangeLow)} – {formatYearMonth(rangeHigh)}
              </span>
            )}
          </div>
        ) : (
          <span className="mt-0.5 text-[14px] text-[var(--ink-muted)]">{t.notLaunched}</span>
        )}
      </div>
    );
  };

  return (
    <section id="trajectory" className="py-14 border-t border-[var(--border-hairline)] scroll-mt-16 lg:scroll-mt-4">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
            {t.title}
          </h2>
          <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          {/* Range segmented control */}
          <div
            role="tablist"
            aria-label="Time window"
            className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)]"
          >
            {(
              [
                { id: 'all', label: t.rangeAll },
                { id: 'llm', label: t.rangeLlm },
                { id: 'observatory', label: t.rangeObs },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                role="tab"
                type="button"
                aria-selected={range === opt.id}
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  range === opt.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Y-Axis mode segmented control */}
          <div
            role="tablist"
            aria-label="Y-axis mode"
            className="inline-flex border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)]"
          >
            {(
              [
                { id: 'arrivalYear', label: t.modeYear },
                { id: 'remainingYears', label: t.modeRem },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                role="tab"
                type="button"
                aria-selected={yMode === opt.id}
                onClick={() => setYMode(opt.id)}
                className={`px-3 py-1.5 text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  yMode === opt.id
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 sm:p-6">
        {/* Live Interactive Crosshair Readout Panel */}
        <div className="pb-5 mb-5 border-b border-[var(--border-hairline)] grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5">
            <div className="text-[13px] font-semibold text-[var(--accent-primary)] tabular-nums">
              {t.snapshotLabel} · {activePoint.date} ·{' '}
              <span className="font-normal text-[var(--ink-muted)]">
                {activePoint.backcast ? t.backcastTag : t.liveTag}
              </span>
            </div>
            <div className="mt-1 text-[17px] font-semibold text-[var(--ink-primary)] leading-snug">
              {lang === 'en' ? activePoint.milestoneEn : activePoint.milestoneZh}
            </div>
            <p className="mt-1 text-[14px] text-[var(--ink-secondary)] leading-relaxed">
              {lang === 'en' ? activePoint.noteEn : activePoint.noteZh}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
            {renderMetricPill(
              lang === 'zh' ? '本观测站 P50' : 'Observatory P50',
              'var(--chart-series-model)',
              activePoint.modelP50,
              activePoint.modelP15,
              activePoint.modelP80
            )}
            {renderMetricPill(
              'Metaculus Q5121',
              'var(--chart-series-q5121)',
              activePoint.metaculus5121,
              activePoint.metaculus5121Low,
              activePoint.metaculus5121High
            )}
            {renderMetricPill('Metaculus Q3479', 'var(--chart-series-q3479)', activePoint.metaculus3479)}
            {renderMetricPill(
              lang === 'zh' ? '实验室领袖共识' : 'Lab Leaders',
              'var(--chart-series-leaders)',
              activePoint.labLeaders
            )}
          </div>
        </div>

        {/* Series Visibility Toggles */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-[13.5px]">
          {[
            { key: 'model' as const, label: t.seriesModel, color: 'var(--chart-series-model)', dashed: false },
            { key: 'q5121' as const, label: t.seriesQ5121, color: 'var(--chart-series-q5121)', dashed: false },
            { key: 'q3479' as const, label: t.seriesQ3479, color: 'var(--chart-series-q3479)', dashed: false },
            { key: 'leaders' as const, label: t.seriesLeaders, color: 'var(--chart-series-leaders)', dashed: true },
          ].map((s) => {
            const on = visible[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSeries(s.key)}
                aria-pressed={on}
                className={`inline-flex items-center gap-2 transition-opacity duration-150 cursor-pointer ${
                  on ? 'opacity-100 text-[var(--ink-primary)] font-medium' : 'opacity-40 text-[var(--ink-muted)]'
                }`}
              >
                <span
                  className="inline-block w-5 h-0 border-t-[2.5px]"
                  style={{
                    borderColor: s.color,
                    borderStyle: s.dashed ? 'dashed' : 'solid',
                  }}
                />
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Precision SVG Plot */}
        <div className="w-full overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            tabIndex={0}
            className="w-full min-w-[680px] h-auto select-none cursor-crosshair focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            role="img"
            aria-label={t.title}
            onMouseMove={(e) => handlePointerScrub(e.clientX)}
            onClick={(e) => handlePointerScrub(e.clientX)}
            onTouchStart={(e) => {
              if (e.touches[0]) handlePointerScrub(e.touches[0].clientX);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) handlePointerScrub(e.touches[0].clientX);
            }}
            onKeyDown={handleKeyDown}
          >
            {/* Horizontal grid & Y ticks */}
            {yTicks.map((tick) => {
              const y = yOf(tick);
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={y}
                    y2={y}
                    stroke="var(--chart-grid)"
                    strokeDasharray={tick === minY ? undefined : '2,3'}
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--chart-tick)"
                    fontSize="12"
                    className="tabular-nums"
                  >
                    {yMode === 'arrivalYear' ? tick : `${tick}${lang === 'zh' ? '年' : 'y'}`}
                  </text>
                </g>
              );
            })}

            {/* Y-axis unit label */}
            <text
              x={pad.left}
              y={14}
              fill="var(--chart-tick)"
              fontSize="12"
              fontWeight="500"
            >
              {yMode === 'arrivalYear' ? t.yLabelYear : t.yLabelRem}
            </text>

            {/* X-axis vertical ticks & labels */}
            {xTicks.map((tk) => (
              <g key={`${tk.label}-${tk.x.toFixed(0)}`}>
                <line
                  x1={tk.x}
                  x2={tk.x}
                  y1={pad.top}
                  y2={height - pad.bottom}
                  stroke="var(--chart-grid-minor)"
                  strokeWidth={1}
                />
                <text
                  x={tk.x}
                  y={height - pad.bottom + 20}
                  textAnchor="middle"
                  fill="var(--chart-tick)"
                  fontSize="12"
                  className="tabular-nums"
                >
                  {tk.label}
                </text>
              </g>
            ))}

            {/* Present-Day Diagonal (y = x) in Predicted Arrival Year mode */}
            {yMode === 'arrivalYear' && (
              <g>
                <line
                  x1={xOf(minX)}
                  y1={yOf(minX)}
                  x2={xOf(maxX)}
                  y2={yOf(maxX)}
                  stroke="var(--chart-axis)"
                  strokeWidth={1.25}
                  strokeDasharray="5,4"
                />
                <text
                  x={xOf(minX) + 8}
                  y={Math.min(height - pad.bottom - 8, yOf(minX) - 6)}
                  textAnchor="start"
                  fill="var(--chart-tick)"
                  fontSize="11.5"
                >
                  {t.presentDiagonal}
                </text>
              </g>
            )}

            {/* Uncertainty Bands */}
            {visible.q5121 && q5121Band && (
              <polygon points={q5121Band} fill="var(--chart-series-q5121)" fillOpacity={0.11} />
            )}
            {visible.model && modelBand && (
              <polygon points={modelBand} fill="var(--chart-series-model)" fillOpacity={0.16} />
            )}

            {/* Curves */}
            {visible.leaders && leadersPath && (
              <path
                d={leadersPath}
                fill="none"
                stroke="var(--chart-series-leaders)"
                strokeWidth={1.75}
                strokeDasharray="5,4"
                strokeLinejoin="round"
              />
            )}
            {visible.q3479 && q3479Path && (
              <path
                d={q3479Path}
                fill="none"
                stroke="var(--chart-series-q3479)"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            )}
            {visible.q5121 && q5121Path && (
              <path
                d={q5121Path}
                fill="none"
                stroke="var(--chart-series-q5121)"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            )}
            {visible.model && modelPath && (
              <path
                d={modelPath}
                fill="none"
                stroke="var(--chart-series-model)"
                strokeWidth={3}
                strokeLinejoin="round"
              />
            )}

            {/* Landmark Event Ticks along bottom axis (skip crowded ticks when zoomed out) */}
            {(() => {
              let lastShownX = -Infinity;
              return filtered.map((pt) => {
                const mark = LANDMARK_LABELS[pt.date];
                const xv = toDecYear(pt.date);
                if (!mark || xv === null) return null;
                if (mark.minSpan && range !== 'observatory') return null;
                const cx = xOf(xv);
                const isLast = pt.date === filtered[filtered.length - 1]?.date;
                if (!isLast && cx - lastShownX < 62) return null;
                lastShownX = cx;
                const isSelected = pt.date === activePoint.date;
                return (
                  <g key={pt.date}>
                    <line
                      x1={cx}
                      x2={cx}
                      y1={height - pad.bottom}
                      y2={height - pad.bottom + 5}
                      stroke={isSelected ? 'var(--chart-series-model)' : 'var(--chart-axis)'}
                      strokeWidth={isSelected ? 2 : 1}
                    />
                    <text
                      x={cx}
                      y={height - 10}
                      textAnchor={
                        pt.date === filtered[0]?.date
                          ? 'start'
                          : isLast
                            ? 'end'
                            : 'middle'
                      }
                      fill={isSelected ? 'var(--ink-primary)' : 'var(--chart-tick)'}
                      fontSize="11.5"
                      fontWeight={isSelected ? '600' : '400'}
                    >
                      {lang === 'en' ? mark.en : mark.zh}
                    </text>
                  </g>
                );
              });
            })()}

            {/* Active Hover/Selected Crosshair */}
            <line
              x1={activeX}
              x2={activeX}
              y1={pad.top}
              y2={height - pad.bottom}
              stroke="var(--ink-primary)"
              strokeWidth={1.25}
              strokeDasharray="3,3"
              strokeOpacity={0.55}
            />

            {/* Active Dots on Crosshair */}
            {[
              { show: visible.leaders, iso: activePoint.labLeaders, color: 'var(--chart-series-leaders)', r: 4 },
              { show: visible.q3479, iso: activePoint.metaculus3479, color: 'var(--chart-series-q3479)', r: 4.5 },
              { show: visible.q5121, iso: activePoint.metaculus5121, color: 'var(--chart-series-q5121)', r: 5 },
              { show: visible.model, iso: activePoint.modelP50, color: 'var(--chart-series-model)', r: 5.5 },
            ].map((dot, idx) => {
              const yv = valOf(activePoint, dot.iso);
              if (!dot.show || yv === null) return null;
              return (
                <circle
                  key={idx}
                  cx={activeX}
                  cy={yOf(yv)}
                  r={dot.r}
                  fill={dot.color}
                  stroke="var(--chart-dot-stroke)"
                  strokeWidth={2}
                />
              );
            })}
          </svg>
        </div>

        <p className="mt-4 pt-3 border-t border-[var(--border-hairline)] text-[13px] text-[var(--ink-muted)]">
          {t.hint}
        </p>
      </div>
    </section>
  );
};
