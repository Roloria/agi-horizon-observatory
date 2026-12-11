import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, RotateCcw, SlidersHorizontal } from 'lucide-react';
import conditionsData from '../data/conditions.json';
import labsData from '../data/labs.json';
import forecastsData from '../data/forecasts.json';
import changelogData from '../data/changelog.json';
import historyData from '../data/forecast-history.json';
import stateSnapshotData from '../data/agi-state.json';
import { computeAgiCountdown, diffDays, formatIsoDate } from '../shared/agi-engine.mjs';
import type {
  AgiCondition,
  AgiStateSnapshot,
  ChangelogEntry,
  ExternalForecast,
  ForecastHistoryPoint,
  LabProfile,
} from './types/data';
import {
  CHANGELOG_EN,
  CONDITION_EN,
  FORECAST_EN,
  UI_COPY,
  type Lang,
} from './i18n/enData';
import { CountdownTrajectoryChart } from './components/CountdownTrajectoryChart';
import { HistoricalTrajectorySection } from './components/HistoricalTrajectorySection';
import { CriticalPathChart } from './components/CriticalPathChart';
import { ForecastTimelineChart } from './components/ForecastTimelineChart';
import { LabsMatrixSection } from './components/LabsMatrixSection';
import { ReportReader } from './components/ReportReader';

const conditions = conditionsData as AgiCondition[];
const labs = labsData as LabProfile[];
const forecasts = forecastsData as ExternalForecast[];
const changelog = changelogData as ChangelogEntry[];
const forecastHistory = historyData as ForecastHistoryPoint[];
const snapshot = stateSnapshotData as AgiStateSnapshot;

type WeightPreset = 'default' | 'capability' | 'infra-safety' | 'custom';

const GITHUB_REPO_URL = 'https://github.com/Roloria/agi-horizon-observatory';

function getInitialLang(): Lang {
  if (typeof window === 'undefined') return 'zh';
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'en' || param === 'zh') return param;
  const saved = window.localStorage.getItem('agi-obs-lang');
  if (saved === 'en' || saved === 'zh') return saved;
  return 'zh';
}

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

function formatDisplayDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-');
  if (lang === 'en') {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return `${months[(Number(m) || 1) - 1]} ${Number(d)}, ${y}`;
  }
  return `${y} 年 ${Number(m)} 月 ${Number(d)} 日`;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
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

  const t = UI_COPY[lang];
  const locale = lang === 'zh' ? 'zh-CN' : 'en-US';

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.pageTitle;
    try {
      window.localStorage.setItem('agi-obs-lang', lang);
      const url = new URL(window.location.href);
      if (url.searchParams.get('lang') !== lang) {
        url.searchParams.set('lang', lang);
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // ignore storage/history failure
    }
  }, [lang, t.pageTitle]);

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

  const selectedEn = lang === 'en' ? CONDITION_EN[selectedCondition.id] : undefined;
  const criticalBottleneckName =
    lang === 'en'
      ? CONDITION_EN[liveModel.criticalPathConditionId]?.name ?? liveModel.criticalPathConditionName
      : liveModel.criticalPathConditionName;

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
            className="font-editorial text-[20px] sm:text-[22px] font-bold tracking-tight text-[var(--ink-primary)] shrink-0"
          >
            {t.brand}
          </a>

          <nav
            aria-label={lang === 'zh' ? '主导航' : 'Primary Navigation'}
            className="hidden lg:flex items-center gap-6 text-[14px] font-medium text-[var(--ink-secondary)]"
          >
            <a href="#overview" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              {t.nav.overview}
            </a>
            <a href="#trajectory" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              {t.nav.trajectory}
            </a>
            <a href="#conditions" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              {t.nav.conditions}
            </a>
            <a href="#labs" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              {t.nav.labs}
            </a>
            <a href="#forecasts" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              {t.nav.forecasts}
            </a>
            <a href="#report" className="hover:text-[var(--accent-primary)] transition-colors duration-150">
              {t.nav.report}
            </a>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden sm:inline text-[13px] text-[var(--ink-muted)] tabular-nums">
              {t.asOfLabel}: {effectiveAsOfDate}
            </span>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-primary)] transition-colors duration-150"
            >
              GitHub
              <ExternalLink className="w-3 h-3" />
            </a>

            {/* Connected Bilingual Toggle */}
            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex border border-[var(--border-strong)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)]"
            >
              <button
                type="button"
                onClick={() => setLang('zh')}
                aria-pressed={lang === 'zh'}
                className={`px-2.5 py-1 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                  lang === 'zh'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                中文
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-1 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1160px] mx-auto px-5 sm:px-8">
        {/* SECTION 1: Immediate Observatory Countdown Dashboard */}
        <section id="overview" className="pt-10 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <h1 className="text-[32px] sm:text-[42px] font-semibold text-[var(--ink-primary)] leading-[1.15]">
                {t.heroHeading}
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2">
                <div className="font-editorial text-[68px] sm:text-[92px] font-bold leading-[0.95] tracking-[-0.03em] text-[var(--accent-primary)] tabular-nums">
                  {liveModel.p50Days.toLocaleString(locale)}
                  <span className="text-[28px] sm:text-[34px] font-medium text-[var(--ink-primary)] ml-2">
                    {t.daysUnit}
                  </span>
                </div>
                <div className="text-[16px] text-[var(--ink-secondary)] tabular-nums">
                  <div className="font-semibold text-[var(--ink-primary)]">
                    {t.p50Title}
                  </div>
                  <div>
                    {t.etaPrefix} {formatDisplayDate(liveModel.targetDates.p50, lang)}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="text-[14px] text-[var(--ink-muted)]">
                    {t.p15Title}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-[26px] font-semibold text-[var(--accent-positive)]">
                      {liveModel.p15Days.toLocaleString(locale)} {t.daysUnit}
                    </span>
                    <span className="text-[14px] text-[var(--ink-secondary)]">
                      {liveModel.targetDates.p15}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[14px] text-[var(--ink-muted)]">
                    {t.p80Title}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-[26px] font-semibold text-[var(--ink-primary)]">
                      {liveModel.p80Days.toLocaleString(locale)} {t.daysUnit}
                    </span>
                    <span className="text-[14px] text-[var(--ink-secondary)]">
                      {liveModel.targetDates.p80}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] space-y-2 text-[15px] text-[var(--ink-secondary)]">
                <div className="flex flex-wrap gap-x-6 gap-y-1.5 tabular-nums">
                  <span>
                    {t.deltaLabel}
                    <strong
                      className={
                        latestDelta <= 0
                          ? 'text-[var(--accent-positive)] font-semibold'
                          : 'text-[var(--accent-bottleneck)] font-semibold'
                      }
                    >
                      {latestDelta <= 0
                        ? `${latestDelta} ${t.deltaAccel}`
                        : `+${latestDelta} ${t.deltaDelay}`}
                    </strong>
                  </span>
                  <span>
                    {t.readinessLabel}
                    <strong className="text-[var(--ink-primary)] font-semibold">
                      {liveModel.compositeReadiness} / {liveModel.compositeThreshold} ({readinessPct}%)
                    </strong>
                  </span>
                  <span>
                    {t.bottleneckLabel}
                    <strong className="text-[var(--accent-bottleneck)] font-semibold">
                      {criticalBottleneckName}
                    </strong>
                  </span>
                </div>

                <p className="pt-2 editorial-prose text-[15px] text-[var(--ink-secondary)]">
                  {t.heroSummary}
                </p>

                {isCustomSensitivity && (
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-[14px] text-[var(--accent-primary)]">
                    <span>
                      {t.customNoticePrefix}
                      {snapshot.p50Days.toLocaleString(locale)}
                      {t.customNoticeSuffix}
                    </span>
                    <button
                      type="button"
                      onClick={resetCalibration}
                      className="inline-flex items-center gap-1 underline font-medium cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {t.restoreDefault}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5">
              <CountdownTrajectoryChart
                changelog={changelog}
                currentP50={liveModel.p50Days}
                currentP15={liveModel.p15Days}
                currentP80={liveModel.p80Days}
                lang={lang}
              />

              <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-4 text-[14px] tabular-nums">
                <div>
                  <div className="text-[var(--ink-muted)]">
                    {t.internalModelLabel} ({Math.round(liveModel.calibrationBlend.internalWeight * 100)}%)
                  </div>
                  <div className="font-semibold text-[var(--ink-primary)] mt-0.5">
                    {liveModel.internalModel.p50Days.toLocaleString(locale)} {t.daysUnit} ({liveModel.internalModel.p50Years} {t.yearsUnit})
                  </div>
                </div>
                <div>
                  <div className="text-[var(--ink-muted)]">
                    {t.externalAnchorLabel} ({Math.round(liveModel.calibrationBlend.externalWeight * 100)}%)
                  </div>
                  <div className="font-semibold text-[var(--ink-primary)] mt-0.5">
                    {liveModel.externalCalibration.p50Days.toLocaleString(locale)} {t.daysUnit} ({liveModel.externalCalibration.p50Years} {t.yearsUnit})
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2 className="text-[20px] font-semibold text-[var(--ink-primary)]">
                {t.changelogTitle}
              </h2>
              <span className="text-[14px] text-[var(--ink-muted)]">
                {t.changelogSubtitle}
              </span>
            </div>

            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
                    <th className="py-2.5 px-4 font-semibold w-32">{t.colDate}</th>
                    <th className="py-2.5 px-4 font-semibold w-40">{t.colBaseline}</th>
                    <th className="py-2.5 px-4 font-semibold w-32">{t.colDelta}</th>
                    <th className="py-2.5 px-4 font-semibold">{t.colDriver}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
                  {changelog.map((entry, idx) => {
                    const enLog = lang === 'en' ? CHANGELOG_EN[entry.date] : undefined;
                    return (
                      <tr key={`${entry.date}-${idx}`} className={idx === 0 ? 'bg-[var(--accent-primary-soft)]/35' : ''}>
                        <td className="py-3 px-4 align-top font-medium text-[var(--ink-primary)] tabular-nums">
                          <div>{entry.date}</div>
                          <div className="text-[12.5px] font-normal text-[var(--ink-muted)] mt-0.5">
                            {entry.backcast ? t.backcastTag : t.liveTag}
                          </div>
                        </td>
                        <td className="py-3 px-4 align-top tabular-nums">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {entry.targetP50 ?? `${entry.p50Days.toLocaleString(locale)} ${t.daysUnit}`}
                          </span>
                          <span className="block text-[13px] text-[var(--ink-muted)]">
                            {entry.p50Days.toLocaleString(locale)} {t.daysUnit} ({t.rangeWord} {entry.p15Days} {t.toWord} {entry.p80Days})
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top font-semibold tabular-nums">
                          {entry.deltaDays === 0 ? (
                            <span className="text-[var(--ink-muted)]">{t.initialBaseline}</span>
                          ) : entry.deltaDays < 0 ? (
                            <span className="text-[var(--accent-positive)]">
                              {entry.deltaDays} {t.daysUnit}
                            </span>
                          ) : (
                            <span className="text-[var(--accent-bottleneck)]">
                              +{entry.deltaDays} {t.daysUnit}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="font-medium text-[var(--ink-primary)]">
                            {enLog?.event ?? entry.event}
                          </div>
                          <p className="mt-0.5 text-[var(--ink-secondary)] leading-relaxed">
                            {enLog?.summary ?? entry.summary}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 1.5: Metaculus-Style Historical AGI Forecast Trajectory (2020-2026) */}
        <HistoricalTrajectorySection
          history={forecastHistory}
          liveP50Date={liveModel.targetDates.p50}
          liveP15Date={liveModel.targetDates.p15}
          liveP80Date={liveModel.targetDates.p80}
          lang={lang}
        />

        {/* SECTION 2: 8 AGI Maturity Conditions + Critical Path + Embedded Weight Sensitivity */}
        <section id="conditions" className="py-14 border-t border-[var(--border-hairline)]">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
                {t.conditionsTitle}
              </h2>
              <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
                {t.conditionsSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSensitivity((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 cursor-pointer self-start"
            >
              <SlidersHorizontal className="w-4 h-4 text-[var(--accent-primary)]" />
              {showSensitivity ? t.toggleSensitivityOpen : t.toggleSensitivityClosed}
            </button>
          </div>

          {showSensitivity && (
            <div className="mb-8 p-5 bg-[var(--bg-surface)] border border-[var(--border-strong)]">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div>
                  <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
                    {t.sensitivityTitle}
                  </h3>
                  <p className="text-[14px] text-[var(--ink-secondary)] mt-0.5">
                    {t.sensitivitySubtitle}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label={t.sensitivityTitle}
                  className="inline-flex flex-wrap border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)] self-start"
                >
                  {[
                    { id: 'default' as const, label: t.presetDefault },
                    { id: 'capability' as const, label: t.presetCapability },
                    { id: 'infra-safety' as const, label: t.presetInfraSafety },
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
                {conditions.map((c) => {
                  const label = lang === 'en' ? CONDITION_EN[c.id]?.shortName ?? c.shortName : c.shortName;
                  return (
                    <label key={c.id} className="block">
                      <div className="flex items-baseline justify-between text-[13.5px] mb-1.5">
                        <span className="font-medium text-[var(--ink-primary)]">{label}</span>
                        <span className="text-[var(--accent-primary)] font-semibold tabular-nums">
                          {t.weightPrefix} {weightOverrides[c.id]}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={30}
                        step={1}
                        value={weightOverrides[c.id]}
                        onChange={(e) => {
                          setPreset('custom');
                          setWeightOverrides((prev) => ({
                            ...prev,
                            [c.id]: Number(e.target.value),
                          }));
                        }}
                        className="editorial-slider w-full"
                      />
                    </label>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <label className="flex items-center gap-4 flex-1 max-w-md text-[14px]">
                  <span className="text-[var(--ink-secondary)] shrink-0">
                    {t.internalShareLabel}{' '}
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
                    {t.liveRecomputePrefix}{' '}
                    <strong className="text-[var(--accent-primary)] text-[16px]">
                      {liveModel.p50Days.toLocaleString(locale)} {t.daysUnit}
                    </strong>{' '}
                    ({liveModel.targetDates.p50})
                  </span>
                  <button
                    type="button"
                    onClick={resetCalibration}
                    className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.resetBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5">
              <CriticalPathChart
                breakdown={liveModel.conditionBreakdown}
                selectedId={selectedCondition.id}
                onSelect={setSelectedConditionId}
                lang={lang}
              />
            </div>

            <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6">
              <div className="pb-4 border-b border-[var(--border-hairline)]">
                <div className="text-[13px] font-medium text-[var(--ink-muted)]">
                  {(selectedEn?.category ?? selectedCondition.category)} · {(selectedEn?.status ?? selectedCondition.status)}
                </div>
                <h3 className="mt-1 text-[20px] font-editorial font-semibold text-[var(--ink-primary)] leading-snug">
                  {selectedEn?.name ?? selectedCondition.name}
                </h3>
                <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
                  {selectedEn?.summary ?? selectedCondition.summary}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-3 pt-3 border-t border-[var(--border-hairline)] text-[14px] tabular-nums">
                  <div>
                    <div className="text-[var(--ink-muted)] text-[13px]">{t.scoreThreshold}</div>
                    <div className="font-semibold text-[var(--ink-primary)]">
                      {selectedBreakdown.projectedScore ?? selectedCondition.score} / {selectedCondition.threshold}
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-muted)] text-[13px]">{t.baseRemaining}</div>
                    <div
                      className={`font-semibold ${
                        selectedBreakdown.isHardBottleneck
                          ? 'text-[var(--accent-bottleneck)]'
                          : 'text-[var(--accent-primary)]'
                      }`}
                    >
                      {selectedBreakdown.baseYears.toFixed(2)} {t.yearsUnit}
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-muted)] text-[13px]">{t.fastSlowRange}</div>
                    <div className="font-semibold text-[var(--ink-primary)]">
                      {selectedBreakdown.fastYears.toFixed(1)} {t.toWord} {selectedBreakdown.slowYears.toFixed(1)} {t.yearsUnit}
                    </div>
                  </div>
                </div>
              </div>

              <div className="py-4 border-b border-[var(--border-hairline)]">
                <h4 className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2.5">
                  {t.benchmarksHeader}
                </h4>
                <div className="space-y-3">
                  {(selectedEn?.keyBenchmarks ?? selectedCondition.keyBenchmarks).map((b) => (
                    <div key={b.name} className="text-[14px]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-[var(--ink-primary)]">{b.name}</span>
                        <span className="font-semibold text-[var(--accent-primary)] tabular-nums text-right">
                          {b.currentBest}
                        </span>
                      </div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {t.leaderPrefix}{b.leader} · {t.targetPrefix}{b.agiTarget}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="py-4 border-b border-[var(--border-hairline)] space-y-4">
                <div>
                  <h4 className="text-[14px] font-semibold text-[var(--accent-positive)] mb-1.5">
                    {t.breakthroughsHeader}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-[14px] text-[var(--ink-secondary)]">
                    {(selectedEn?.recentBreakthroughs ?? selectedCondition.recentBreakthroughs).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-[14px] font-semibold text-[var(--accent-bottleneck)] mb-1.5">
                    {t.blockersHeader}
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-[14px] text-[var(--ink-secondary)]">
                    {(selectedEn?.remainingBlockers ?? selectedCondition.remainingBlockers).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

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
        <LabsMatrixSection labs={labs} lang={lang} />

        {/* SECTION 4: External Forecast Calibration Panel */}
        <section id="forecasts" className="py-14 border-t border-[var(--border-hairline)]">
          <div className="mb-7">
            <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
              {t.forecastsTitle}
            </h2>
            <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
              {t.forecastsSubtitlePrefix}
              {liveModel.targetDates.p50}
              {t.forecastsSubtitleSuffix}
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 mb-6">
            <ForecastTimelineChart
              forecasts={forecasts}
              modelP15Date={liveModel.targetDates.p15}
              modelP50Date={liveModel.targetDates.p50}
              modelP80Date={liveModel.targetDates.p80}
              lang={lang}
            />
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
                  <th className="py-3 px-4 font-semibold">{t.colSource}</th>
                  <th className="py-3 px-4 font-semibold">{t.colCalWeight}</th>
                  <th className="py-3 px-4 font-semibold">{t.colRange}</th>
                  <th className="py-3 px-4 font-semibold">{t.colDefNotes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
                {forecasts.map((f) => {
                  const fEn = lang === 'en' ? FORECAST_EN[f.id] : undefined;
                  return (
                    <tr key={f.id}>
                      <td className="py-3.5 px-4 align-top">
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                        >
                          {fEn?.source ?? f.source}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                          {fEn?.category ?? f.category}
                          {f.liveMeta?.forecasters
                            ? `${t.forecastersSyncedPrefix}${f.liveMeta.forecasters.toLocaleString(locale)}${t.forecastersSyncedSuffix}`
                            : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top font-semibold tabular-nums text-[var(--ink-primary)]">
                        {f.calibrationWeight > 0
                          ? `${Math.round(f.calibrationWeight * 100)}%`
                          : t.referenceOnly}
                      </td>
                      <td className="py-3.5 px-4 align-top tabular-nums text-[var(--ink-primary)]">
                        <div className="font-semibold">
                          {f.medianDate.slice(0, 7)} ({t.medianWord})
                        </div>
                        <div className="text-[13px] text-[var(--ink-muted)]">
                          {f.earlyDate.slice(0, 7)} {t.toWord} {f.lateDate.slice(0, 7)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="text-[var(--ink-primary)]">{fEn?.definition ?? f.definition}</div>
                        <div className="text-[13.5px] text-[var(--ink-secondary)] mt-1">
                          {fEn?.notes ?? f.notes}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 5: Synchronized In-Site Deep Research Report */}
        <ReportReader lang={lang} />
      </main>

      <footer className="mt-10 border-t border-[var(--border-strong)] bg-[var(--bg-subtle)]/70">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-[14px] text-[var(--ink-secondary)]">
          <div className="md:col-span-6 space-y-2">
            <div className="font-editorial text-[18px] font-bold text-[var(--ink-primary)]">
              {t.footerTitle}
            </div>
            <p className="editorial-prose">{t.footerDesc}</p>
            <div className="pt-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
              {t.lastSyncLabel}
              {snapshot.lastUpdatedIso.replace('T', ' ').slice(0, 19)} UTC ·{' '}
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
              >
                {t.githubRepoLink}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="md:col-span-6 space-y-2">
            <div className="font-semibold text-[var(--ink-primary)]">{t.cliTitle}</div>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 text-[13px] text-[var(--ink-primary)] space-y-1.5 overflow-x-auto">
              <div>
                <code>npm run update:data</code> {t.cliDesc1}
              </div>
              <div>
                <code>
                  npm run update:data -- --set-condition continual-learning=56 --note &quot;Online continual learning breakthrough&quot;
                </code>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
