import React, { useState } from 'react';
import { ExternalLink, Radio } from 'lucide-react';
import type { LiveSignalsData } from '../types/data';
import type { Lang } from '../i18n/enData';

interface LiveSignalsSectionProps {
  signals: LiveSignalsData;
  lang: Lang;
}

type SignalTab = 'announcements' | 'openReleases' | 'epoch';

const COPY = {
  zh: {
    title: '自动抓取外部情报流（每日同步）',
    subtitle:
      '每日自动拉取 OpenAI、Google DeepMind、METR 官方 RSS，HuggingFace 开源模型榜及 Epoch AI 算力/模型档案库；每周一自动检测新旗舰并生成 GitHub 审核 PR。',
    tabAnnouncements: '官方博客与评测 RSS',
    tabOpen: 'HuggingFace 开源动态',
    tabEpoch: 'Epoch AI 模型档案',
    syncedAt: '最近抓取',
    sourcesOk: '数据源正常',
    likesWord: '赞',
    paramsWord: '参数',
    colSource: '来源',
    colTitle: '动态 / 模型',
    colDate: '日期',
  },
  en: {
    title: 'Automated External Intelligence Feed (Daily Sync)',
    subtitle:
      'Automatically synced daily from OpenAI, Google DeepMind, and METR RSS feeds, HuggingFace Hub open-weight registries, and Epoch AI model records; reviewed weekly via automated GitHub Pull Requests.',
    tabAnnouncements: 'Official Lab & Eval RSS',
    tabOpen: 'HuggingFace Open Releases',
    tabEpoch: 'Epoch AI Model Archive',
    syncedAt: 'Last fetched',
    sourcesOk: 'feeds active',
    likesWord: 'likes',
    paramsWord: 'Params',
    colSource: 'Source',
    colTitle: 'Announcement / Model',
    colDate: 'Date',
  },
} as const;

export const LiveSignalsSection: React.FC<LiveSignalsSectionProps> = ({ signals, lang }) => {
  const t = COPY[lang];
  const [tab, setTab] = useState<SignalTab>('announcements');
  const okCount = signals.sources.filter((s) => s.status === 'ok').length;

  return (
    <section id="signals" className="py-14 border-t border-[var(--border-hairline)] scroll-mt-16 lg:scroll-mt-4">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
            {t.title}
          </h2>
          <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
            {t.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.title}
          className="inline-flex flex-wrap border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-x divide-[var(--border-hairline)] self-start"
        >
          {(
            [
              { id: 'announcements', label: `${t.tabAnnouncements} (${signals.latestAnnouncements.length})` },
              { id: 'openReleases', label: `${t.tabOpen} (${signals.latestOpenReleases.length})` },
              { id: 'epoch', label: `${t.tabEpoch} (${signals.latestEpochModels.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                tab === item.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pipeline Source Health Bar */}
      <div className="mb-4 px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <div className="inline-flex items-center gap-2 font-medium text-[var(--ink-primary)] tabular-nums">
          <Radio className="w-3.5 h-3.5 text-[var(--accent-positive)]" />
          <span>
            {okCount}/{signals.sources.length} {t.sourcesOk}
          </span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span className="text-[var(--ink-muted)]">
            {t.syncedAt}: {signals.generatedAtIso.replace('T', ' ').slice(0, 16)} UTC
          </span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-[var(--ink-muted)] tabular-nums">
          {signals.sources.map((s) => (
            <span key={s.id}>
              <span
                className={
                  s.status === 'ok'
                    ? 'text-[var(--accent-positive)] font-semibold'
                    : 'text-[var(--accent-bottleneck)] font-semibold'
                }
              >
                ●
              </span>{' '}
              {s.name}
            </span>
          ))}
        </div>
      </div>

      {/* Feed Table */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
              <th className="py-2.5 px-4 font-semibold w-44">{t.colSource}</th>
              <th className="py-2.5 px-4 font-semibold">{t.colTitle}</th>
              <th className="py-2.5 px-4 font-semibold text-right w-32">{t.colDate}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)] text-[14px]">
            {tab === 'announcements' &&
              signals.latestAnnouncements.map((item, idx) => (
                <tr key={`${item.url}-${idx}`} className="hover:bg-[var(--bg-subtle)]/50 transition-colors duration-150">
                  <td className="py-3 px-4 font-semibold text-[var(--ink-primary)]">{item.source}</td>
                  <td className="py-3 px-4">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5 font-medium"
                    >
                      {item.title}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </td>
                  <td className="py-3 px-4 text-right text-[var(--ink-muted)] tabular-nums">
                    {item.date || '--'}
                  </td>
                </tr>
              ))}

            {tab === 'openReleases' &&
              signals.latestOpenReleases.map((rel) => (
                <tr key={rel.modelId} className="hover:bg-[var(--bg-subtle)]/50 transition-colors duration-150">
                  <td className="py-3 px-4 font-semibold text-[var(--ink-primary)]">{rel.org}</td>
                  <td className="py-3 px-4">
                    <a
                      href={rel.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5 font-medium"
                    >
                      <code>{rel.modelId}</code>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <span className="ml-3 text-[13px] text-[var(--ink-muted)] tabular-nums">
                      {rel.likes.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')} {t.likesWord}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-[var(--ink-muted)] tabular-nums">
                    {rel.lastModified || '--'}
                  </td>
                </tr>
              ))}

            {tab === 'epoch' &&
              signals.latestEpochModels.map((em, idx) => (
                <tr key={`${em.model}-${idx}`} className="hover:bg-[var(--bg-subtle)]/50 transition-colors duration-150">
                  <td className="py-3 px-4 font-semibold text-[var(--ink-primary)]">
                    {em.organization}
                  </td>
                  <td className="py-3 px-4">
                    <a
                      href={em.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5 font-medium"
                    >
                      {em.model}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    {em.parameters && (
                      <span className="ml-3 text-[13px] text-[var(--ink-muted)] tabular-nums">
                        {t.paramsWord}: {em.parameters}
                        {em.activeParameters ? ` (${em.activeParameters} active)` : ''}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right text-[var(--ink-muted)] tabular-nums">
                    {em.date}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
