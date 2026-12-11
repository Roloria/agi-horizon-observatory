import { useMemo, useState } from 'react';
import { ExternalLink, RotateCcw, SlidersHorizontal } from 'lucide-react';
import conditionsData from '../data/conditions.json';
import labsData from '../data/labs.json';
import forecastsData from '../data/forecasts.json';
import changelogData from '../data/changelog.json';
import stateSnapshotData from '../data/agi-state.json';
import { computeAgiCountdown, diffDays, formatIsoDate } from '../shared/agi-engine.mjs';
import type {
  AgiCondition,
  AgiStateSnapshot,
  ChangelogEntry,
  ExternalForecast,
  LabProfile,
} from './types/data';
import { CountdownTrajectoryChart } from './components/CountdownTrajectoryChart';
import { CriticalPathChart } from './components/CriticalPathChart';
import { ForecastTimelineChart } from './components/ForecastTimelineChart';
import { LabsMatrixSection } from './components/LabsMatrixSection';
import { ReportReader } from './components/ReportReader';

const conditions = conditionsData as AgiCondition[];
const labs = labsData as LabProfile[];
const forecasts = forecastsData as ExternalForecast[];
const changelog = changelogData as ChangelogEntry[];
const snapshot = stateSnapshotData as AgiStateSnapshot;

type WeightPreset = 'default' | 'capability' | 'infra-safety';

function buildPresetWeights(preset: WeightPreset): Record<string, number> {
  const map: Record<string, number> = {};
  for (const c of conditions) {
    if (preset === 'default') {
      map[c.id] = c.weight;
    } else if (preset === 'capability') {
      map[c.id] =
        c.category === '核心认知能力'
          ? 22
          : c.category === '系统与工程能力'
            ? 10
            : 2;
    } else {
      map[c.id] =
        c.category === '算力与安全门控'
          ? 22
          : c.id === 'continual-learning' || c.id === 'reliability-verification'
            ? 18
            : 6;
    }
  }
  return map;
}

function formatChineseDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`;
}

export default function App() {
  const [selectedConditionId, setSelectedConditionId] = useState<string>(
    snapshot.criticalPathConditionId || conditions[0].id
  );
  const [preset, setPreset] = useState<WeightPreset>('default');
  const [weightOverrides, setWeightOverrides] = useState<Record<string, number>>(() =>
    buildPresetWeights('default')
  );
  const [internalBlend, setInternalBlend] = useState<number>(
    snapshot.calibrationBlend.internalWeight
  );
  const [showSensitivity, setShowSensitivity] = useState<boolean>(false);

  // Use visitor's current date if later than snapshot asOfDate, so the countdown ticks naturally day by day
  const effectiveAsOfDate = useMemo(() => {
    const todayIso = formatIsoDate(new Date());
    return diffDays(snapshot.asOfDate, todayIso) > 0 ? todayIso : snapshot.asOfDate;
  }, []);

  const isCustomSensitivity = useMemo(() => {
    if (Math.abs(internalBlend - snapshot.calibrationBlend.internalWeight) > 0.001) {
      return true;
    }
    return conditions.some((c) => weightOverrides[c.id] !== c.weight);
  }, [weightOverrides, internalBlend]);

  const liveModel = useMemo(
    () =>
      computeAgiCountdown({
        conditions,
        forecasts,
        asOfDate: effectiveAsOfDate,
        weightOverrides,
        internalBlend,
      }),
    [effectiveAsOfDate, weightOverrides, internalBlend]
  );

  const selectedCondition =
    conditions.find((c) => c.id === selectedConditionId) ?? conditions[0];
  const selectedBreakdown =
    liveModel.conditionBreakdown.find((b) => b.id === selectedCondition.id) ??
    liveModel.conditionBreakdown[0];

  const applyPreset = (next: WeightPreset) => {
    setPreset(next);
    setWeightOverrides(buildPresetWeights(next));
    if (next === 'default') {
      setInternalBlend(snapshot.calibrationBlend.internalWeight);
    }
  };

  const resetCalibration = () => {
    applyPreset('default');
  };

  const latestDelta = snapshot.deltaFromPreviousDays;
  const readinessPct = Math.round(
    (liveModel.compositeReadiness / liveModel.compositeThreshold) * 100
  );

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)]">
      {/* Compact single-line masthead navigation */}
      <header className="sticky top-0 z-30 bg-[var(--bg-paper)]/95 backdrop-blur-xs border-b border-[var(--border-hairline)]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#overview"
            className="font-editorial text-[22px] font-bold tracking-tight text-[var(--ink-primary)] shrink-0"
          >
            AGI 观测站
          </a>

          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[var(--ink-secondary)]"
          >
            <a href="#overview" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              倒计时总览
            </a>
            <a href="#conditions" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              8 维成熟条件
            </a>
            <a href="#labs" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              全球大模型矩阵
            </a>
            <a href="#forecasts" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              外部预测校准
            </a>
            <a href="#report" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              深度研究报告
            </a>
          </nav>

          <div className="text-[13px] text-[var(--ink-muted)] tabular-nums shrink-0">
            观测基准：{effectiveAsOfDate}
          </div>
        </div>
      </header>

      <main className="max-w-[1160px] mx-auto px-5 sm:px-8">
        {/* SECTION 1: Immediate Observatory Countdown Dashboard */}
        <section id="overview" className="pt-10 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left 7 columns: Primary P50 countdown + P15/P80 bounds */}
            <div className="lg:col-span-7">
              <h1 className="text-[32px] sm:text-[42px] font-semibold text-[var(--ink-primary)] leading-[1.15]">
                距离经济与科研级 AGI 预计还需
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2">
                <div className="font-editorial text-[68px] sm:text-[92px] font-bold leading-[0.95] tracking-[-0.03em] text-[var(--accent-primary)] tabular-nums">
                  {liveModel.p50Days.toLocaleString('zh-CN')}
                  <span className="text-[28px] sm:text-[34px] font-medium text-[var(--ink-primary)] ml-2">
                    天
                  </span>
                </div>
                <div className="text-[16px] text-[var(--ink-secondary)] tabular-nums">
                  <div className="font-semibold text-[var(--ink-primary)]">
                    基准综合预测（P50）
                  </div>
                  <div>预计抵达 {formatChineseDate(liveModel.targetDates.p50)}</div>
                </div>
              </div>

              {/* Fastest Plausible (P15) & Conservative Upper Bound (P80) */}
              <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="text-[14px] text-[var(--ink-muted)]">
                    最快加速情景下限（P15）
                  </div>
                  <div className="mt-1 flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-[26px] font-semibold text-[var(--accent-positive)]">
                      {liveModel.p15Days.toLocaleString('zh-CN')} 天
                    </span>
                    <span className="text-[14px] text-[var(--ink-secondary)]">
                      {liveModel.targetDates.p15}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[14px] text-[var(--ink-muted)]">
                    保守上限情景（P80）
                  </div>
                  <div className="mt-1 flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-[26px] font-semibold text-[var(--ink-primary)]">
                      {liveModel.p80Days.toLocaleString('zh-CN')} 天
                    </span>
                    <span className="text-[14px] text-[var(--ink-secondary)]">
                      {liveModel.targetDates.p80}
                    </span>
                  </div>
                </div>
              </div>

              {/* Plain typographic analytical summary strip (no decorative badges) */}
              <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] space-y-2 text-[15px] text-[var(--ink-secondary)]">
                <div className="flex flex-wrap gap-x-6 gap-y-1.5 tabular-nums">
                  <span>
                    较上期调整：
                    <strong
                      className={
                        latestDelta <= 0
                          ? 'text-[var(--accent-positive)] font-semibold'
                          : 'text-[var(--accent-bottleneck)] font-semibold'
                      }
                    >
                      {latestDelta <= 0 ? `${latestDelta} 天（加速）` : `+${latestDelta} 天（延后）`}
                    </strong>
                  </span>
                  <span>
                    8 维综合成熟度：
                    <strong className="text-[var(--ink-primary)] font-semibold">
                      {liveModel.compositeReadiness} / {liveModel.compositeThreshold}（{readinessPct}%）
                    </strong>
                  </span>
                  <span>
                    最慢关键短板：
                    <strong className="text-[var(--accent-bottleneck)] font-semibold">
                      {liveModel.criticalPathConditionName}
                    </strong>
                  </span>
                </div>

                <p className="pt-2 editorial-prose text-[15px] text-[var(--ink-secondary)]">
                  本倒计时将 0 天锚定于“远程全能知识工作者 + 自主 AI 研发闭环”级数字通用智能，由 70% 自建 8 维木桶短板关键路径模型与 30% 外部预测校准（Metaculus、METR 外推与实验室领袖预期）合成。
                </p>

                {isCustomSensitivity && (
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-[14px] text-[var(--accent-primary)]">
                    <span>
                      当前正在使用自定义权重敏感度参数（默认基准为 {snapshot.p50Days.toLocaleString('zh-CN')} 天）。
                    </span>
                    <button
                      type="button"
                      onClick={resetCalibration}
                      className="inline-flex items-center gap-1 underline font-medium cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      恢复研究基准
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 columns: Precision SVG historical countdown trajectory */}
            <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5">
              <CountdownTrajectoryChart
                changelog={changelog}
                currentP50={liveModel.p50Days}
                currentP15={liveModel.p15Days}
                currentP80={liveModel.p80Days}
              />

              <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-4 text-[14px] tabular-nums">
                <div>
                  <div className="text-[var(--ink-muted)]">自建 8 维模型（{Math.round(liveModel.calibrationBlend.internalWeight * 100)}%）</div>
                  <div className="font-semibold text-[var(--ink-primary)] mt-0.5">
                    {liveModel.internalModel.p50Days.toLocaleString('zh-CN')} 天（{liveModel.internalModel.p50Years} 年）
                  </div>
                </div>
                <div>
                  <div className="text-[var(--ink-muted)]">外部预测锚点（{Math.round(liveModel.calibrationBlend.externalWeight * 100)}%）</div>
                  <div className="font-semibold text-[var(--ink-primary)] mt-0.5">
                    {liveModel.externalCalibration.p50Days.toLocaleString('zh-CN')} 天（{liveModel.externalCalibration.p50Years} 年）
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Countdown Changelog Table */}
          <div className="mt-10 pt-8 border-t border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2 className="text-[20px] font-semibold text-[var(--ink-primary)]">
                倒计时变更日志（Changelog）
              </h2>
              <span className="text-[14px] text-[var(--ink-muted)]">
                记录历次前沿模型突破、基准饱和与基础设施约束对预期天数的净影响
              </span>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
                    <th className="py-2.5 px-4 font-semibold w-32">更新日期</th>
                    <th className="py-2.5 px-4 font-semibold w-36">基准倒计时</th>
                    <th className="py-2.5 px-4 font-semibold w-32">相对变化</th>
                    <th className="py-2.5 px-4 font-semibold">核心驱动事件与归因</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
                  {changelog.map((entry, idx) => (
                    <tr key={`${entry.date}-${idx}`} className={idx === 0 ? 'bg-[var(--accent-primary-soft)]/35' : ''}>
                      <td className="py-3 px-4 align-top font-medium text-[var(--ink-primary)] tabular-nums">
                        {entry.date}
                      </td>
                      <td className="py-3 px-4 align-top tabular-nums">
                        <span className="font-semibold text-[var(--ink-primary)]">
                          {entry.p50Days.toLocaleString('zh-CN')} 天
                        </span>
                        <span className="block text-[13px] text-[var(--ink-muted)]">
                          区间 {entry.p15Days} 至 {entry.p80Days}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-semibold tabular-nums">
                        {entry.deltaDays === 0 ? (
                          <span className="text-[var(--ink-muted)]">初始基线</span>
                        ) : entry.deltaDays < 0 ? (
                          <span className="text-[var(--accent-positive)]">{entry.deltaDays} 天</span>
                        ) : (
                          <span className="text-[var(--accent-bottleneck)]">+{entry.deltaDays} 天</span>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="font-medium text-[var(--ink-primary)]">{entry.event}</div>
                        <p className="mt-0.5 text-[var(--ink-secondary)] leading-relaxed">
                          {entry.summary}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 2: 8 AGI Maturity Conditions + Critical Path + Embedded Weight Sensitivity */}
        <section id="conditions" className="py-14 border-t border-[var(--border-hairline)]">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
                8 大 AGI 成熟条件与木桶短板关键路径
              </h2>
              <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
                AGI 达成受限于最慢的必要条件而非单一强项。模型采用加权三次幂均值叠加最慢硬短板（65% / 35%）推演关键路径。
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSensitivity((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 cursor-pointer self-start"
            >
              <SlidersHorizontal className="w-4 h-4 text-[var(--accent-primary)]" />
              {showSensitivity ? '收起权重敏感度检验' : '调节维度权重检验敏感度'}
            </button>
          </div>

          {/* Collapsible Lightweight Sensitivity Drawer */}
          {showSensitivity && (
            <div className="mb-8 p-5 bg-[var(--bg-surface)] border border-[var(--border-strong)]">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div>
                  <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
                    权重敏感度与外部校准比例检验
                  </h3>
                  <p className="text-[14px] text-[var(--ink-secondary)] mt-0.5">
                    拖动滑块或切换预设，实时观察首页 P50 / P15 / P80 倒计时与最慢关键路径的响应幅度。
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="权重预设视角"
                  className="inline-flex border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)] self-start"
                >
                  {[
                    { id: 'default' as const, label: '默认研究权重' },
                    { id: 'capability' as const, label: '偏重纯模型能力' },
                    { id: 'infra-safety' as const, label: '偏重电力与安全门控' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={preset === item.id}
                      onClick={() => applyPreset(item.id)}
                      className={`px-3 py-1.5 text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                        preset === item.id
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
                {conditions.map((c) => (
                  <label key={c.id} className="block">
                    <div className="flex items-baseline justify-between text-[13.5px] mb-1.5">
                      <span className="font-medium text-[var(--ink-primary)]">{c.shortName}</span>
                      <span className="text-[var(--accent-primary)] font-semibold tabular-nums">
                        权重 {weightOverrides[c.id]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      step={1}
                      value={weightOverrides[c.id]}
                      onChange={(e) => {
                        setPreset('default');
                        setWeightOverrides((prev) => ({
                          ...prev,
                          [c.id]: Number(e.target.value),
                        }));
                      }}
                      className="editorial-slider w-full"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <label className="flex items-center gap-4 flex-1 max-w-md text-[14px]">
                  <span className="text-[var(--ink-secondary)] shrink-0">
                    内部模型占比：
                    <strong className="text-[var(--ink-primary)] tabular-nums">
                      {Math.round(internalBlend * 100)}%
                    </strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(internalBlend * 100)}
                    onChange={(e) => setInternalBlend(Number(e.target.value) / 100)}
                    className="editorial-slider flex-1"
                  />
                </label>

                <div className="flex items-center gap-5 text-[14px] tabular-nums">
                  <span>
                    实时重算 P50：
                    <strong className="text-[var(--accent-primary)] text-[16px]">
                      {liveModel.p50Days.toLocaleString('zh-CN')} 天
                    </strong>
                    （{liveModel.targetDates.p50}）
                  </span>
                  <button
                    type="button"
                    onClick={resetCalibration}
                    className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    重置
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 columns: Critical Path Horizon Bars */}
            <div className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5">
              <CriticalPathChart
                breakdown={liveModel.conditionBreakdown}
                selectedId={selectedCondition.id}
                onSelect={setSelectedConditionId}
              />
            </div>

            {/* Right 5 columns: Selected Condition Detailed Technical Dossier */}
            <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
              <div className="pb-4 border-b border-[var(--border-hairline)]">
                <div className="text-[13px] font-medium text-[var(--ink-muted)]">
                  {selectedCondition.category} · {selectedCondition.status}
                </div>
                <h3 className="mt-1 text-[20px] font-editorial font-semibold text-[var(--ink-primary)] leading-snug">
                  {selectedCondition.name}
                </h3>
                <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
                  {selectedCondition.summary}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-3 pt-3 border-t border-[var(--border-hairline)] text-[14px] tabular-nums">
                  <div>
                    <div className="text-[var(--ink-muted)] text-[13px]">当前 / 门槛</div>
                    <div className="font-semibold text-[var(--ink-primary)]">
                      {selectedCondition.score} / {selectedCondition.threshold}
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-muted)] text-[13px]">基准剩余</div>
                    <div
                      className={`font-semibold ${
                        selectedBreakdown.isHardBottleneck
                          ? 'text-[var(--accent-bottleneck)]'
                          : 'text-[var(--accent-primary)]'
                      }`}
                    >
                      {selectedBreakdown.baseYears.toFixed(2)} 年
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-muted)] text-[13px]">快/慢区间</div>
                    <div className="font-semibold text-[var(--ink-primary)]">
                      {selectedBreakdown.fastYears.toFixed(1)} 至 {selectedBreakdown.slowYears.toFixed(1)} 年
                    </div>
                  </div>
                </div>
              </div>

              {/* Verified Benchmarks */}
              <div className="py-4 border-b border-[var(--border-hairline)]">
                <h4 className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2.5">
                  核心观测基准与 AGI 目标
                </h4>
                <div className="space-y-3">
                  {selectedCondition.keyBenchmarks.map((b) => (
                    <div key={b.name} className="text-[14px]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-[var(--ink-primary)]">{b.name}</span>
                        <span className="font-semibold text-[var(--accent-primary)] tabular-nums text-right">
                          {b.currentBest}
                        </span>
                      </div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        领先者：{b.leader} · 目标：{b.agiTarget}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Breakthroughs & Remaining Blockers */}
              <div className="py-4 border-b border-[var(--border-hairline)] space-y-4">
                <div>
                  <h4 className="text-[14px] font-semibold text-[var(--accent-positive)] mb-1.5">
                    2026 年关键突破
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-[14px] text-[var(--ink-secondary)]">
                    {selectedCondition.recentBreakthroughs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-[14px] font-semibold text-[var(--accent-bottleneck)] mb-1.5">
                    尚未攻克的核心瓶颈
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-[14px] text-[var(--ink-secondary)]">
                    {selectedCondition.remainingBlockers.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sources */}
              <div className="pt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px]">
                {selectedCondition.sources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
                  >
                    {src.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: 11 Global Frontier AI Labs Matrix */}
        <LabsMatrixSection labs={labs} />

        {/* SECTION 4: External Forecast Calibration Panel */}
        <section id="forecasts" className="py-14 border-t border-[var(--border-hairline)]">
          <div className="mb-7">
            <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
              外部权威预测基准对照与校准面板
            </h2>
            <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
              将本观测站 8 维关键路径结论与 Metaculus 预测社区、METR 任务时长外推、Epoch AI 算力趋势及前沿实验室负责人公开预测并排比对，红色虚线标示本模型当前 P50 基准日期（{liveModel.targetDates.p50}）。
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 mb-6">
            <ForecastTimelineChart
              forecasts={forecasts}
              modelP15Date={liveModel.targetDates.p15}
              modelP50Date={liveModel.targetDates.p50}
              modelP80Date={liveModel.targetDates.p80}
            />
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
                  <th className="py-3 px-4 font-semibold">外部来源</th>
                  <th className="py-3 px-4 font-semibold">校准权重</th>
                  <th className="py-3 px-4 font-semibold">时间区间（早 / 中位 / 晚）</th>
                  <th className="py-3 px-4 font-semibold">定义口径与偏差说明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
                {forecasts.map((f) => (
                  <tr key={f.id}>
                    <td className="py-3.5 px-4 align-top">
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                      >
                        {f.source}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {f.category}
                        {f.liveMeta?.forecasters
                          ? ` · 已同步 ${f.liveMeta.forecasters.toLocaleString('zh-CN')} 名预测者`
                          : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top font-semibold tabular-nums text-[var(--ink-primary)]">
                      {f.calibrationWeight > 0
                        ? `${Math.round(f.calibrationWeight * 100)}%`
                        : '仅对照'}
                    </td>
                    <td className="py-3.5 px-4 align-top tabular-nums text-[var(--ink-primary)]">
                      <div className="font-semibold">{f.medianDate.slice(0, 7)}（中位）</div>
                      <div className="text-[13px] text-[var(--ink-muted)]">
                        {f.earlyDate.slice(0, 7)} 至 {f.lateDate.slice(0, 7)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="text-[var(--ink-primary)]">{f.definition}</div>
                      <div className="text-[13.5px] text-[var(--ink-secondary)] mt-1">
                        {f.notes}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 5: Synchronized In-Site Deep Research Report */}
        <ReportReader />
      </main>

      {/* Clean Editorial Footer with Dynamic Update Pipeline Documentation */}
      <footer className="mt-10 border-t border-[var(--border-strong)] bg-[var(--bg-subtle)]/70">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-[14px] text-[var(--ink-secondary)]">
          <div className="md:col-span-6 space-y-2">
            <div className="font-editorial text-[18px] font-bold text-[var(--ink-primary)]">
              AGI 观测站 · 动态数据与自动更新架构
            </div>
            <p className="editorial-prose">
              本站由结构化 JSON 数据层（<code>data/*.json</code>）与共享关键路径引擎（<code>shared/agi-engine.mjs</code>）驱动，配套每日定时运行的 GitHub Actions 流水线与本地 CLI 工具，零数据库即可持续演进。
            </p>
            <div className="pt-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
              最近数据同步时间：{snapshot.lastUpdatedIso.replace('T', ' ').slice(0, 19)} UTC ·{' '}
              {snapshot.syncLogs.join(' ｜ ')}
            </div>
          </div>

          <div className="md:col-span-6 space-y-2">
            <div className="font-semibold text-[var(--ink-primary)]">
              本地一键更新与调分命令
            </div>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 text-[13px] text-[var(--ink-primary)] space-y-1.5 overflow-x-auto">
              <div><code>npm run update:data</code>（拉取 Metaculus 公开状态并按今日重算倒计时）</div>
              <div>
                <code>
                  npm run update:data -- --set-condition continual-learning=56 --note &quot;在线持续学习突破&quot;
                </code>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
