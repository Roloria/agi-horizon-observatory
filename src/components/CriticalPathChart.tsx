import React from 'react';
import type { ConditionHorizonBreakdown } from '../../shared/agi-engine.mjs';
import { CONDITION_EN, UI_COPY, type Lang } from '../i18n/enData';

interface CriticalPathChartProps {
  breakdown: ConditionHorizonBreakdown[];
  selectedId: string;
  onSelect: (id: string) => void;
  lang: Lang;
}

export const CriticalPathChart: React.FC<CriticalPathChartProps> = ({
  breakdown,
  selectedId,
  onSelect,
  lang,
}) => {
  const t = UI_COPY[lang];
  const sorted = [...breakdown].sort((a, b) => b.baseYears - a.baseYears);
  const maxYears = Math.max(4.5, ...sorted.map((d) => d.baseYears)) * 1.08;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
          {t.criticalPathTitle}
        </h3>
        <span className="text-[14px] text-[var(--ink-muted)]">
          {t.criticalPathHint}
        </span>
      </div>

      <div className="divide-y divide-[var(--border-hairline)]">
        {sorted.map((item) => {
          const isSelected = item.id === selectedId;
          const isBottleneck = item.isHardBottleneck || item.baseYears >= 3.0;
          const barPct = Math.min(100, (item.baseYears / maxYears) * 100);
          const displayScore = item.projectedScore ?? item.score;
          const readinessPct = Math.round((displayScore / item.threshold) * 100);
          const label = lang === 'en' ? CONDITION_EN[item.id]?.shortName ?? item.shortName : item.shortName;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`w-full text-left py-3.5 px-3 -mx-3 rounded-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] cursor-pointer ${
                isSelected ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]/60'
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center">
                <div className="md:col-span-4 flex flex-col">
                  <span className="text-[15px] font-medium text-[var(--ink-primary)] leading-snug">
                    {label}
                    {item.isHardBottleneck && (
                      <span className="ml-2 text-[13px] font-semibold text-[var(--accent-bottleneck)]">
                        {t.slowestBadge}
                      </span>
                    )}
                  </span>
                  <span className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                    {t.currentWord} {displayScore} / {t.thresholdWord} {item.threshold} ({t.readinessPctWord} {readinessPct}% · {t.weightPrefix} {Math.round(item.normalizedWeight * 100)}%)
                  </span>
                </div>

                <div className="md:col-span-5">
                  <div className="h-3 w-full bg-[var(--bg-subtle)] relative overflow-hidden">
                    <div
                      className="h-full transition-[width] duration-200 ease-out"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: item.isHardBottleneck
                          ? 'var(--accent-bottleneck)'
                          : isBottleneck
                            ? 'var(--chart-bar-warn)'
                            : 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>

                <div className="md:col-span-3 md:text-right tabular-nums whitespace-nowrap">
                  <span
                    className={`text-[15px] font-semibold ${
                      item.isHardBottleneck
                        ? 'text-[var(--accent-bottleneck)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {t.needPrefix ? `${t.needPrefix} ` : ''}
                    {item.baseYears.toFixed(2)} {t.yearsUnit}
                  </span>
                  <span className="block text-[13px] text-[var(--ink-muted)]">
                    {t.approxDaysPrefix}
                    {item.baseDays.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')} {t.daysUnit.toLowerCase()}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
