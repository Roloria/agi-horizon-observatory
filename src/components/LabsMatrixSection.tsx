import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { LabProfile } from '../types/data';
import { LAB_EN, UI_COPY, type Lang } from '../i18n/enData';

interface LabsMatrixSectionProps {
  labs: LabProfile[];
  lang: Lang;
}

type FilterKey = 'ALL' | 'US' | 'CN' | 'OPEN';

export const LabsMatrixSection: React.FC<LabsMatrixSectionProps> = ({ labs, lang }) => {
  const t = UI_COPY[lang];
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [expandedId, setExpandedId] = useState<string>(labs[0]?.id ?? 'openai');

  const filtered = labs.filter((lab) => {
    if (filter === 'US') return lab.region === 'US';
    if (filter === 'CN') return lab.region === 'CN';
    if (filter === 'OPEN') return lab.weights.includes('开源') || lab.weights.includes('混合');
    return true;
  });

  const tabs: Array<{ key: FilterKey; label: string }> = [
    { key: 'ALL', label: `${t.tabAll} (${labs.length})` },
    { key: 'US', label: `${t.tabUS} (${labs.filter((l) => l.region === 'US').length})` },
    { key: 'CN', label: `${t.tabCN} (${labs.filter((l) => l.region === 'CN').length})` },
    {
      key: 'OPEN',
      label: `${t.tabOpen} (${labs.filter((l) => l.weights.includes('开源') || l.weights.includes('混合')).length})`,
    },
  ];

  return (
    <section id="labs" className="py-14 border-t border-[var(--border-hairline)] scroll-mt-16 lg:scroll-mt-4">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
            {t.labsTitle}
          </h2>
          <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
            {t.labsSubtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.labsTitle}
          className="inline-flex flex-wrap border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)] self-start"
        >
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`px-3.5 py-2 text-[14px] font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
              <th className="py-3 px-4 font-semibold">{t.colLab}</th>
              <th className="py-3 px-4 font-semibold">{t.colFlagship}</th>
              <th className="py-3 px-4 font-semibold">{t.colWeights}</th>
              <th className="py-3 px-4 font-semibold">{t.colContext}</th>
              <th className="py-3 px-4 font-semibold">{t.colArch}</th>
              <th className="py-3 px-4 font-semibold text-right">{t.colDossier}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)] text-[15px]">
            {filtered.map((lab) => {
              const isExpanded = expandedId === lab.id;
              const en = lang === 'en' ? LAB_EN[lab.id] : undefined;
              const name = en?.name ?? lab.name;
              const weights = en?.weights ?? lab.weights;
              const contextWindow = en?.contextWindow ?? lab.contextWindow;
              const architecture = en?.architecture ?? lab.architecture;
              const headlineMetrics = en?.headlineMetrics ?? lab.headlineMetrics;
              const coreEdge = en?.coreEdge ?? lab.coreEdge;
              const latestMilestone = en?.latestMilestone ?? lab.latestMilestone;
              const agiStance = en?.agiStance ?? lab.agiStance;

              return (
                <React.Fragment key={lab.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? '' : lab.id)}
                    className={`cursor-pointer transition-colors duration-150 ${
                      isExpanded ? 'bg-[var(--accent-primary-soft)]/50' : 'hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[var(--ink-primary)]">{name}</div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {lab.region === 'US' ? t.regionUS : t.regionCN} · {lab.releaseWindow}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[var(--accent-primary)]">{lab.flagship}</div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {en?.secondaryModels ?? lab.secondaryModels}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-[14px] text-[var(--ink-secondary)]">
                      {weights}
                    </td>
                    <td className="py-3.5 px-4 align-top text-[14px] text-[var(--ink-primary)] tabular-nums">
                      {contextWindow}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="text-[14px] text-[var(--ink-primary)] font-medium">
                        {headlineMetrics[0]?.benchmark}: {headlineMetrics[0]?.value}
                      </div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {architecture}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? t.collapse : t.details} ${name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedId(isExpanded ? '' : lab.id);
                        }}
                        className="inline-flex items-center gap-1 text-[14px] text-[var(--accent-primary)] font-medium hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-xs cursor-pointer"
                      >
                        {isExpanded ? t.collapse : t.details}
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[var(--bg-paper)]">
                      <td colSpan={6} className="px-5 py-5 border-t border-[var(--border-hairline)]">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          <div className="lg:col-span-7 space-y-3">
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                {t.edgeLabel}
                              </span>
                              <p className="mt-1 text-[15px] text-[var(--ink-primary)]">
                                {coreEdge}
                              </p>
                            </div>
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                {t.milestoneLabel}
                              </span>
                              <p className="mt-1 text-[15px] text-[var(--ink-primary)]">
                                {latestMilestone}
                              </p>
                            </div>
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                {t.stanceLabel}
                              </span>
                              <p className="mt-1 text-[15px] text-[var(--ink-secondary)]">
                                {agiStance}
                              </p>
                            </div>
                          </div>

                          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between">
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                {t.metricsLabel}
                              </span>
                              <dl className="mt-2 divide-y divide-[var(--border-hairline)]">
                                {headlineMetrics.map((m) => (
                                  <div
                                    key={m.benchmark}
                                    className="py-2 flex items-baseline justify-between gap-4 text-[14px]"
                                  >
                                    <dt className="text-[var(--ink-secondary)]">{m.benchmark}</dt>
                                    <dd className="font-semibold text-[var(--ink-primary)] text-right tabular-nums">
                                      {m.value}
                                    </dd>
                                  </div>
                                ))}
                              </dl>
                            </div>
                            <div className="mt-4">
                              <a
                                href={lab.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--accent-primary)] hover:underline"
                              >
                                {t.visitLabLink}
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[var(--border-hairline)]">
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            {t.usCnTitle}
          </h3>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            {t.usCnBody}
          </p>
        </div>
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            {t.closedOpenTitle}
          </h3>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            {t.closedOpenBody}
          </p>
        </div>
      </div>
    </section>
  );
};
