import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import reportZh from '../../report/AGI_Progress_Research_Report_2026.md?raw';
import reportEn from '../../report/AGI_Progress_Research_Report_2026_EN.md?raw';
import { UI_COPY, type Lang } from '../i18n/enData';
import type { NavChapter } from './SidebarNav';

interface ReportReaderProps {
  lang: Lang;
}

export function slugifyHeading(text: string): string {
  return (
    'sec-' +
    text
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase()
  );
}

export function getReportToc(lang: Lang): NavChapter[] {
  const md = lang === 'en' ? reportEn : reportZh;
  const chapters: NavChapter[] = [];
  for (const rawLine of md.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith('## ')) {
      const title = line.slice(3).trim();
      chapters.push({ id: slugifyHeading(title), title });
    }
  }
  return chapters;
}

function cleanMathText(math: string): string {
  return math
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\tilde\{([^}]+)\}/g, '$1~')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1) / ($2)')
    .replace(/\\left|\\right/g, '')
    .replace(/\\cdot/g, '·')
    .replace(/\\sum_i/g, 'Σ_i')
    .replace(/\\max_i/g, 'max_i')
    .replace(/\\max/g, 'max')
    .replace(/\\ln/g, 'ln')
    .replace(/\\beta/g, 'β')
    .replace(/\\tau/g, 'τ')
    .replace(/\\in/g, '∈')
    .replace(/\\,/g, ' ')
    .replace(/\\/g, '');
}

function renderInline(text: string): React.ReactNode[] {
  const normalized = text
    .replace(/\$([^$]+)\$/g, (_, math: string) => cleanMathText(math))
    .replace(/——/g, '：');

  const tokens = normalized.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[var(--ink-primary)]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      const inner = tok.slice(1, -1);
      if (/^https?:\/\//.test(inner)) {
        return (
          <a
            key={i}
            href={inner}
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent-primary)] hover:underline break-all"
          >
            {inner}
          </a>
        );
      }
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 bg-[var(--bg-subtle)] text-[var(--accent-primary)] text-[14px] rounded-xs"
        >
          {inner}
        </code>
      );
    }
    const linkMatch = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="text-[var(--accent-primary)] hover:underline"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export const ReportReader: React.FC<ReportReaderProps> = ({ lang }) => {
  const t = UI_COPY[lang];
  const activeMarkdown = lang === 'en' ? reportEn : reportZh;

  const { toc, blocks } = useMemo(() => {
    const lines = activeMarkdown.split(/\r?\n/);
    const anchors: NavChapter[] = [];
    const parsed: Array<
      | { type: 'h2'; id: string; text: string }
      | { type: 'h3'; text: string }
      | { type: 'p'; text: string }
      | { type: 'quote'; lines: string[] }
      | { type: 'ul'; items: string[] }
      | { type: 'ol'; items: string[] }
      | { type: 'table'; headers: string[]; rows: string[][] }
      | { type: 'formula'; text: string }
    > = [];

    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line || line === '---' || line.startsWith('# ')) {
        i += 1;
        continue;
      }

      if (line.startsWith('## ')) {
        const title = line.slice(3).trim();
        const id = slugifyHeading(title);
        anchors.push({ id, title });
        parsed.push({ type: 'h2', id, text: title });
        i += 1;
        continue;
      }

      if (line.startsWith('### ')) {
        parsed.push({ type: 'h3', text: line.slice(4).trim() });
        i += 1;
        continue;
      }

      if (line.startsWith('> ')) {
        const qLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          qLines.push(lines[i].trim().slice(2).trim());
          i += 1;
        }
        parsed.push({ type: 'quote', lines: qLines });
        continue;
      }

      if (line.startsWith('$$') && line.endsWith('$$')) {
        parsed.push({ type: 'formula', text: line.slice(2, -2).trim() });
        i += 1;
        continue;
      }

      if (line.startsWith('|')) {
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          tableLines.push(lines[i].trim());
          i += 1;
        }
        if (tableLines.length >= 2) {
          const splitRow = (r: string) =>
            r
              .replace(/^\|/, '')
              .replace(/\|$/, '')
              .split('|')
              .map((cell) => cell.trim());
          const headers = splitRow(tableLines[0]);
          const rows = tableLines.slice(2).map(splitRow);
          parsed.push({ type: 'table', headers, rows });
        }
        continue;
      }

      if (line.startsWith('- ')) {
        const items: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('- ')) {
          items.push(lines[i].trim().slice(2).trim());
          i += 1;
        }
        parsed.push({ type: 'ul', items });
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        }
        parsed.push({ type: 'ol', items });
        continue;
      }

      parsed.push({ type: 'p', text: line });
      i += 1;
    }

    return { toc: anchors, blocks: parsed };
  }, [activeMarkdown]);

  const handleDownload = () => {
    const blob = new Blob([activeMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      lang === 'en'
        ? 'AGI_Progress_Research_Report_2026_EN.md'
        : 'AGI_Progress_Research_Report_2026.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="report" className="py-14 border-t border-[var(--border-hairline)] scroll-mt-16 lg:scroll-mt-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="text-[28px] font-semibold text-[var(--ink-primary)] leading-tight">
            {t.reportTitle}
          </h2>
          <p className="mt-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
            {t.reportSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-[14px] font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors duration-150 cursor-pointer self-start shrink-0"
        >
          <Download className="w-4 h-4" />
          {t.downloadReport}
        </button>
      </div>

      {/* Compact inline chapter jump strip for fast scanning */}
      <div className="mt-5 pb-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px]">
        <span className="font-semibold text-[var(--ink-muted)]">{t.sidebar.reportChapters}:</span>
        {toc.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="text-[var(--ink-secondary)] hover:text-[var(--accent-primary)] transition-colors duration-150"
          >
            {item.title}
          </a>
        ))}
      </div>

      <article className="mt-8 space-y-5">
        {blocks.map((block, idx) => {
          if (block.type === 'h2') {
            return (
              <h2
                key={idx}
                id={block.id}
                className="pt-6 text-[24px] font-semibold text-[var(--ink-primary)] border-t border-[var(--border-hairline)] first:border-t-0 first:pt-0 scroll-mt-20 lg:scroll-mt-6"
              >
                {block.text}
              </h2>
            );
          }
          if (block.type === 'h3') {
            return (
              <h3 key={idx} className="pt-2 text-[17px] font-semibold text-[var(--ink-primary)]">
                {block.text}
              </h3>
            );
          }
          if (block.type === 'quote') {
            return (
              <blockquote
                key={idx}
                className="border-l-2 border-[var(--accent-primary)] pl-4 py-2 bg-[var(--bg-subtle)] space-y-1 text-[15px] text-[var(--ink-secondary)]"
              >
                {block.lines.map((l, j) => (
                  <div key={j}>{renderInline(l)}</div>
                ))}
              </blockquote>
            );
          }
          if (block.type === 'formula') {
            return (
              <div
                key={idx}
                className="py-3 px-4 bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[14px] text-[var(--ink-primary)] overflow-x-auto tabular-nums"
              >
                <code>{cleanMathText(block.text)}</code>
              </div>
            );
          }
          if (block.type === 'table') {
            return (
              <div key={idx} className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-strong)]">
                      {block.headers.map((h, j) => (
                        <th key={j} className="py-2.5 px-3 font-semibold text-[var(--ink-secondary)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {block.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td key={ci} className="py-2.5 px-3 align-top text-[var(--ink-primary)] tabular-nums">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (block.type === 'ul') {
            return (
              <ul key={idx} className="list-disc pl-5 space-y-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          }
          if (block.type === 'ol') {
            return (
              <ol key={idx} className="list-decimal pl-5 space-y-2 text-[16px] text-[var(--ink-secondary)] editorial-prose">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          }
          return (
            <p key={idx} className="text-[16px] text-[var(--ink-secondary)] editorial-prose">
              {renderInline(block.text)}
            </p>
          );
        })}
      </article>
    </section>
  );
};
