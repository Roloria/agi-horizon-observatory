import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { LabProfile } from '../types/data';

interface LabsMatrixSectionProps {
  labs: LabProfile[];
}

type FilterKey = 'ALL' | 'US' | 'CN' | 'OPEN';

export const LabsMatrixSection: React.FC<LabsMatrixSectionProps> = ({ labs }) => {
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [expandedId, setExpandedId] = useState<string>(labs[0]?.id ?? 'openai');

  const filtered = labs.filter((lab) => {
    if (filter === 'US') return lab.region === 'US';
    if (filter === 'CN') return lab.region === 'CN';
    if (filter === 'OPEN') return lab.weights.includes('开源') || lab.weights.includes('混合');
    return true;
  });

  const tabs: Array<{ key: FilterKey; label: string }> = [
    { key: 'ALL', label: `全部实验室 (${labs.length})` },
    { key: 'US', label: `美国第一梯队 (${labs.filter((l) => l.region === 'US').length})` },
    { key: 'CN', label: `中国第一梯队 (${labs.filter((l) => l.region === 'CN').length})` },
    {
      key: 'OPEN',
      label: `开源与混合路线 (${labs.filter((l) => l.weights.includes('开源') || l.weights.includes('混合')).length})`,
    },
  ];

  return (
    <section id="labs" className="py-14 border-t border-[var(--border-hairline)]">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
            全球 11 家 AI 大模型实验室最新进展矩阵
          </h2>
          <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
            覆盖美国五强与中国六强截至 2026 年 12 月的最新旗舰型号、核心架构创新与公开基准表现。点击任意行查看详细技术档案。
          </p>
        </div>

        {/* Connected segmented control (non-button cluster) */}
        <div
          role="tablist"
          aria-label="按地区或开源策略筛选大模型实验室"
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
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial data matrix table */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]/70 text-[14px] text-[var(--ink-secondary)]">
              <th className="py-3 px-4 font-semibold">实验室 / 阵营</th>
              <th className="py-3 px-4 font-semibold">最新旗舰型号</th>
              <th className="py-3 px-4 font-semibold">权重策略</th>
              <th className="py-3 px-4 font-semibold">上下文</th>
              <th className="py-3 px-4 font-semibold">代表架构与前沿指标</th>
              <th className="py-3 px-4 font-semibold text-right">档案</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)] text-[15px]">
            {filtered.map((lab) => {
              const isExpanded = expandedId === lab.id;
              return (
                <React.Fragment key={lab.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? '' : lab.id)}
                    className={`cursor-pointer transition-colors duration-150 ${
                      isExpanded ? 'bg-[var(--accent-primary-soft)]/50' : 'hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[var(--ink-primary)]">{lab.name}</div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {lab.region === 'US' ? '美国' : '中国'} · {lab.releaseWindow}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[var(--accent-primary)]">{lab.flagship}</div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {lab.secondaryModels}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-[14px] text-[var(--ink-secondary)]">
                      {lab.weights}
                    </td>
                    <td className="py-3.5 px-4 align-top text-[14px] text-[var(--ink-primary)] tabular-nums">
                      {lab.contextWindow}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="text-[14px] text-[var(--ink-primary)] font-medium">
                        {lab.headlineMetrics[0]?.benchmark}：{lab.headlineMetrics[0]?.value}
                      </div>
                      <div className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                        {lab.architecture}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <span className="inline-flex items-center gap-1 text-[14px] text-[var(--accent-primary)] font-medium">
                        {isExpanded ? '收起' : '详情'}
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[var(--bg-paper)]">
                      <td colSpan={6} className="px-5 py-5 border-t border-[var(--border-hairline)]">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          <div className="lg:col-span-7 space-y-3">
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                核心差异化优势
                              </span>
                              <p className="mt-1 text-[15px] text-[var(--ink-primary)]">
                                {lab.coreEdge}
                              </p>
                            </div>
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                2026 年末关键里程碑
                              </span>
                              <p className="mt-1 text-[15px] text-[var(--ink-primary)]">
                                {lab.latestMilestone}
                              </p>
                            </div>
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                AGI 路线与时间表立场
                              </span>
                              <p className="mt-1 text-[15px] text-[var(--ink-secondary)]">
                                {lab.agiStance}
                              </p>
                            </div>
                          </div>

                          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between">
                            <div>
                              <span className="text-[13px] font-semibold text-[var(--ink-muted)]">
                                核心基准与架构观测指标
                              </span>
                              <dl className="mt-2 divide-y divide-[var(--border-hairline)]">
                                {lab.headlineMetrics.map((m) => (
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
                                访问官方主页与技术公告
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

      {/* Bilateral US-China & Closed vs Open concise synthesis */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[var(--border-hairline)]">
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            中美双极代差研判：从单点落后转向结构互补
          </h3>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            美国五强在 ARC-AGI-2 顶层抽象推理、OSWorld 桌面操控、长程自主软件工程与 ASL-4 级前沿安全验证上保持微弱领先；中国六强则全面迈入 1M 上下文与 2T 至 3T 级稀疏 MoE 时代，凭借 CSA、mHC、Loop Transformer 与 MSA2 等底层架构创新将代差压缩至 3 至 6 个月，并在 HLE 跨学科难题（Kimi K3.1 Pro 约 70%）、极低推理成本与原生视频世界生成（Seedance 2.5）实现并跑或局部领跑。
          </p>
        </div>
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            闭源与开源新分工：顶层冲高与底层通缩并行
          </h3>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            2026 年末行业已形成清晰分层：OpenAI GPT-6.2 Astra、Anthropic Claude Fable/Mythos 5.2、Google Gemini 4 Carbon 以及阿里 Qwen4-Max、Meta Muse Wonder 走闭源商业冲顶路线，承担最严苛的科研与企业级自治任务；而 DeepSeek-V4、Llama 4（10M 上下文）、Kimi K3 与 Qwen4 衍生开源家族则锁死全行业推理成本底线，加速全球开发者与私有部署生态普及。
          </p>
        </div>
      </div>
    </section>
  );
};
