import React from 'react';
import type { ConditionHorizonBreakdown } from '../../shared/agi-engine.mjs';

interface CriticalPathChartProps {
  breakdown: ConditionHorizonBreakdown[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export const CriticalPathChart: React.FC<CriticalPathChartProps> = ({
  breakdown,
  selectedId,
  onSelect,
}) => {
  // Sort descending by remaining baseYears so the slowest critical-path bottlenecks appear at top
  const sorted = [...breakdown].sort((a, b) => b.baseYears - a.baseYears);
  const maxYears = Math.max(4.5, ...sorted.map((d) => d.baseYears)) * 1.08;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
          关键路径剩余年数排序（木桶短板视图）
        </h3>
        <span className="text-[14px] text-[var(--ink-muted)]">
          点击任意维度展开基准数据与卡点详情
        </span>
      </div>

      <div className="divide-y divide-[var(--border-hairline)]">
        {sorted.map((item) => {
          const isSelected = item.id === selectedId;
          const isBottleneck = item.isHardBottleneck || item.baseYears >= 3.0;
          const barPct = Math.min(100, (item.baseYears / maxYears) * 100);
          const readinessPct = Math.round((item.score / item.threshold) * 100);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`w-full text-left py-3.5 px-3 -mx-3 rounded-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                isSelected ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-subtle)]/60'
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center">
                <div className="md:col-span-4 flex flex-col">
                  <span className="text-[15px] font-medium text-[var(--ink-primary)] leading-snug">
                    {item.shortName}
                    {item.isHardBottleneck && (
                      <span className="ml-2 text-[13px] font-semibold text-[var(--accent-bottleneck)]">
                        最慢关键路径
                      </span>
                    )}
                  </span>
                  <span className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                    当前 {item.score} / 门槛 {item.threshold}（达标度 {readinessPct}% · 权重 {Math.round(item.normalizedWeight * 100)}%）
                  </span>
                </div>

                <div className="md:col-span-6">
                  <div className="h-3 w-full bg-[var(--bg-subtle)] relative overflow-hidden">
                    <div
                      className="h-full transition-[width] duration-200 ease-out"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: item.isHardBottleneck
                          ? 'var(--accent-bottleneck)'
                          : isBottleneck
                            ? '#c96f44'
                            : 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>

                <div className="md:col-span-2 md:text-right tabular-nums">
                  <span
                    className={`text-[15px] font-semibold ${
                      item.isHardBottleneck
                        ? 'text-[var(--accent-bottleneck)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    还需 {item.baseYears.toFixed(2)} 年
                  </span>
                  <span className="block text-[13px] text-[var(--ink-muted)]">
                    约 {item.baseDays.toLocaleString('zh-CN')} 天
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
