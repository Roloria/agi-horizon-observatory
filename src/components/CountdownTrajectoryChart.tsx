import React from 'react';
import type { ChangelogEntry } from '../types/data';
import { UI_COPY, type Lang } from '../i18n/enData';

interface CountdownTrajectoryChartProps {
  changelog: ChangelogEntry[];
  currentP50: number;
  currentP15: number;
  currentP80: number;
  lang: Lang;
}

export const CountdownTrajectoryChart: React.FC<CountdownTrajectoryChartProps> = ({
  changelog,
  currentP50,
  currentP15,
  currentP80,
  lang,
}) => {
  const t = UI_COPY[lang];

  const points = [...changelog].reverse().map((item, idx, arr) => {
    const isLatest = idx === arr.length - 1;
    return {
      date: item.date.slice(0, 7),
      p50: isLatest ? currentP50 : item.p50Days,
      p15: isLatest ? currentP15 : item.p15Days,
      p80: isLatest ? currentP80 : item.p80Days,
      event: item.event,
    };
  });

  const width = 520;
  const height = 248;
  const pad = { top: 24, right: 24, bottom: 38, left: 50 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMax = Math.max(2400, ...points.map((p) => p.p80));
  const yStep = rawMax > 2600 ? 750 : 600;
  const maxY = Math.ceil(rawMax / yStep) * yStep;
  const minY = 0;

  const xOf = (i: number) =>
    pad.left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const yOf = (val: number) =>
    pad.top + plotH - ((val - minY) / (maxY - minY)) * plotH;

  const p50Path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.p50).toFixed(1)}`)
    .join(' ');

  const bandPoints = [
    ...points.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.p80).toFixed(1)}`),
    ...[...points]
      .reverse()
      .map((p, idx) => `${xOf(points.length - 1 - idx).toFixed(1)},${yOf(p.p15).toFixed(1)}`),
  ].join(' ');

  const yTicks: number[] = [];
  for (let tick = 0; tick <= maxY; tick += yStep) {
    yTicks.push(tick);
  }

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
          {t.trajectoryTitle}
        </h3>
        <span className="text-[13px] text-[var(--ink-muted)] tabular-nums">
          {t.trajectoryUnit}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={t.trajectoryTitle}
      >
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
                strokeDasharray={tick === 0 ? undefined : '2,3'}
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
                {tick}
              </text>
            </g>
          );
        })}

        <polygon points={bandPoints} fill="var(--chart-series-model)" fillOpacity={0.14} />

        <polyline
          fill="none"
          stroke="var(--chart-series-model)"
          strokeOpacity={0.45}
          strokeWidth={1.25}
          strokeDasharray="4,4"
          points={points.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.p80).toFixed(1)}`).join(' ')}
        />
        <polyline
          fill="none"
          stroke="var(--accent-positive)"
          strokeOpacity={0.7}
          strokeWidth={1.25}
          strokeDasharray="4,4"
          points={points.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.p15).toFixed(1)}`).join(' ')}
        />

        <path
          d={p50Path}
          fill="none"
          stroke="var(--chart-series-model)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />

        {points.map((p, i) => {
          const cx = xOf(i);
          const cy = yOf(p.p50);
          const isLast = i === points.length - 1;
          return (
            <g key={p.date}>
              <circle
                cx={cx}
                cy={cy}
                r={isLast ? 5 : 3.5}
                fill={isLast ? 'var(--accent-bottleneck)' : 'var(--bg-surface)'}
                stroke={isLast ? 'var(--accent-bottleneck)' : 'var(--chart-series-model)'}
                strokeWidth={2}
              />
              {isLast && (
                <text
                  x={cx - 4}
                  y={cy - 12}
                  textAnchor="end"
                  fill="var(--ink-primary)"
                  fontSize="12.5"
                  fontWeight="600"
                  className="tabular-nums"
                >
                  {p.p50} {lang === 'zh' ? '天' : 'd'}
                </text>
              )}
              <text
                x={cx}
                y={height - 12}
                textAnchor={i === 0 ? 'start' : isLast ? 'end' : 'middle'}
                fill="var(--chart-tick)"
                fontSize="12"
                className="tabular-nums"
              >
                {p.date}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-1 text-[13px] text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-[2.5px] bg-[var(--chart-series-model)] inline-block" />
          {t.trajectoryLegendP50}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-[10px] bg-[var(--accent-primary-soft)] border-y border-dashed border-[var(--chart-series-model)]/60 inline-block" />
          {t.trajectoryLegendBand}
        </span>
      </div>
    </div>
  );
};
