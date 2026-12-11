import React from 'react';
import type { ExternalForecast } from '../types/data';

interface ForecastTimelineChartProps {
  forecasts: ExternalForecast[];
  modelP15Date: string;
  modelP50Date: string;
  modelP80Date: string;
}

function dateToDecimalYear(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return y + ((m || 1) - 1) / 12 + ((d || 1) - 1) / 365.25;
}

export const ForecastTimelineChart: React.FC<ForecastTimelineChartProps> = ({
  forecasts,
  modelP15Date,
  modelP50Date,
  modelP80Date,
}) => {
  const rows = [
    {
      id: 'our-model',
      label: '本观测站综合模型（8 维 + 校准）',
      early: dateToDecimalYear(modelP15Date),
      median: dateToDecimalYear(modelP50Date),
      late: dateToDecimalYear(modelP80Date),
      medianText: modelP50Date.slice(0, 7),
      highlight: true,
    },
    ...forecasts.map((f) => ({
      id: f.id,
      label: f.source,
      early: dateToDecimalYear(f.earlyDate),
      median: dateToDecimalYear(f.medianDate),
      late: dateToDecimalYear(f.lateDate),
      medianText: f.medianDate.slice(0, 7),
      highlight: false,
    })),
  ];

  const minYear = 2026.5;
  const maxYear = 2036.5;
  const ticks = [2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036];

  const width = 920;
  const leftCol = 250;
  const rightPad = 76;
  const topPad = 34;
  const rowH = 38;
  const height = topPad + rows.length * rowH + 22;
  const plotW = width - leftCol - rightPad;

  const xOf = (yr: number) =>
    leftCol + ((Math.min(maxYear, Math.max(minYear, yr)) - minYear) / (maxYear - minYear)) * plotW;

  const modelP50X = xOf(dateToDecimalYear(modelP50Date));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[680px] h-auto"
        role="img"
        aria-label="本模型与外部权威 AGI 时间线预测区间对照图"
      >
        {/* Year ticks & vertical grid */}
        {ticks.map((yr) => {
          const x = xOf(yr);
          return (
            <g key={yr}>
              <line
                x1={x}
                x2={x}
                y1={topPad - 8}
                y2={height - 16}
                stroke="#d8ddd5"
                strokeWidth={1}
                strokeDasharray="2,3"
              />
              <text
                x={x}
                y={topPad - 14}
                textAnchor="middle"
                fill="#5a656a"
                fontSize="12"
                className="tabular-nums"
              >
                {yr}
              </text>
            </g>
          );
        })}

        {/* Vertical reference line for Our Model P50 */}
        <line
          x1={modelP50X}
          x2={modelP50X}
          y1={topPad - 4}
          y2={height - 16}
          stroke="#b33a2b"
          strokeWidth={1.5}
          strokeDasharray="4,3"
        />

        {/* Forecast rows */}
        {rows.map((row, idx) => {
          const cy = topPad + idx * rowH + rowH / 2;
          const xEarly = xOf(row.early);
          const xMedian = xOf(row.median);
          const xLate = xOf(row.late);

          return (
            <g key={row.id}>
              {row.highlight && (
                <rect
                  x={0}
                  y={cy - rowH / 2 + 2}
                  width={width}
                  height={rowH - 4}
                  fill="#e6eff0"
                  fillOpacity={0.7}
                />
              )}
              <line
                x1={0}
                x2={width}
                y1={cy + rowH / 2}
                y2={cy + rowH / 2}
                stroke="#e5e8e2"
                strokeWidth={1}
              />

              {/* Label */}
              <text
                x={10}
                y={cy + 4}
                fill={row.highlight ? '#111618' : '#354045'}
                fontSize="13.5"
                fontWeight={row.highlight ? '600' : '400'}
              >
                {row.label}
              </text>

              {/* Early to Late Range Whisker */}
              <line
                x1={xEarly}
                x2={xLate}
                y1={cy}
                y2={cy}
                stroke={row.highlight ? '#194d55' : '#6e7b80'}
                strokeWidth={row.highlight ? 6 : 4}
                strokeOpacity={row.highlight ? 0.35 : 0.25}
                strokeLinecap="round"
              />

              {/* End ticks */}
              <circle cx={xEarly} cy={cy} r={2.5} fill={row.highlight ? '#1b6b4f' : '#6e7b80'} />
              <circle cx={xLate} cy={cy} r={2.5} fill={row.highlight ? '#194d55' : '#6e7b80'} />

              {/* Median Diamond / Circle */}
              <circle
                cx={xMedian}
                cy={cy}
                r={row.highlight ? 6 : 4.5}
                fill={row.highlight ? '#b33a2b' : '#194d55'}
                stroke="#ffffff"
                strokeWidth={1.5}
              />

              {/* Median date text at right */}
              <text
                x={width - 8}
                y={cy + 4}
                textAnchor="end"
                fill={row.highlight ? '#b33a2b' : '#434e53'}
                fontSize="13"
                fontWeight={row.highlight ? '600' : '500'}
                className="tabular-nums"
              >
                {row.medianText}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
