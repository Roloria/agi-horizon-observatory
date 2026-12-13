#!/usr/bin/env node
/**
 * AGI Horizon Observatory - Live External Signal & Benchmark Collector
 *
 * Collects verified machine-readable feeds from:
 *   - OpenAI News RSS
 *   - Google DeepMind Blog RSS
 *   - METR Research & Notes RSS
 *   - HuggingFace Hub API (DeepSeek, Qwen, Zhipu GLM, Moonshot Kimi, MiniMax, ByteDance Seed, Meta Llama)
 *   - Epoch AI Notable AI Models CSV
 *   - Official SWE-bench Verified Leaderboard JSON
 *
 * Usage:
 *   node scripts/collect-live-signals.mjs
 *   node scripts/collect-live-signals.mjs --dry-run
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const USER_AGENT = 'AGI-Horizon-Observatory/1.2';

const RSS_SOURCES = [
  { id: 'openai-rss', source: 'OpenAI', category: 'lab', url: 'https://openai.com/news/rss.xml' },
  {
    id: 'deepmind-rss',
    source: 'Google DeepMind',
    category: 'lab',
    url: 'https://deepmind.google/blog/rss.xml',
  },
  { id: 'metr-rss', source: 'METR', category: 'eval', url: 'https://metr.org/feed.xml' },
];

const HF_ORGS = [
  { org: 'deepseek-ai', labId: 'deepseek' },
  { org: 'Qwen', labId: 'qwen' },
  { org: 'zai-org', labId: 'zhipu-glm' },
  { org: 'moonshotai', labId: 'moonshot-kimi' },
  { org: 'MiniMaxAI', labId: 'minimax' },
  { org: 'ByteDance-Seed', labId: 'bytedance-seed' },
  { org: 'meta-llama', labId: 'meta' },
];

async function fetchText(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json, application/xml, text/xml, text/csv, */*' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return { text, latencyMs: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}

function decodeXmlEntities(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\u2011/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xml, sourceName, category, limit = 6) {
  const items = [];
  const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRe.exec(xml)) && items.length < limit) {
    const block = match[1];
    const pick = (tag) => {
      const m = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
      return m ? decodeXmlEntities(m[1]) : '';
    };
    const title = pick('title');
    const link = pick('link');
    const rawDate = pick('pubDate') || pick('dc:date');
    const parsed = rawDate ? new Date(rawDate) : null;
    const date =
      parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString().slice(0, 10) : '';
    if (title && link) {
      items.push({ source: sourceName, category, title, date, url: link });
    }
  }
  return items;
}

/**
 * Minimal RFC-4180 CSV line parser that respects quoted fields and embedded commas.
 */
function parseCsvRow(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function formatParams(raw) {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(0)}M`;
  return String(num);
}

export async function collectLiveSignals() {
  const sources = [];
  let latestAnnouncements = [];
  let latestOpenReleases = [];
  let latestEpochModels = [];
  let sweBenchVerified = null;
  let epochNotableCount = null;

  // 1. Official RSS feeds (OpenAI, DeepMind, METR)
  await Promise.all(
    RSS_SOURCES.map(async (src) => {
      try {
        const { text, latencyMs } = await fetchText(src.url, 9000);
        const items = parseRssItems(text, src.source, src.category, 6);
        latestAnnouncements.push(...items);
        sources.push({
          id: src.id,
          name: `${src.source} RSS`,
          status: 'ok',
          count: items.length,
          latencyMs,
        });
      } catch (err) {
        sources.push({
          id: src.id,
          name: `${src.source} RSS`,
          status: 'fallback',
          count: 0,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    })
  );

  latestAnnouncements = latestAnnouncements
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 12);

  // 2. HuggingFace Hub API across tracked open/hybrid labs
  const hfStart = Date.now();
  let hfOkCount = 0;
  let hfErr = null;
  await Promise.all(
    HF_ORGS.map(async ({ org, labId }) => {
      try {
        const { text } = await fetchText(
          `https://huggingface.co/api/models?author=${encodeURIComponent(org)}&sort=lastModified&direction=-1&limit=4`,
          8000
        );
        const models = JSON.parse(text);
        if (Array.isArray(models)) {
          hfOkCount += 1;
          for (const m of models) {
            if (!m?.id || m.private) continue;
            latestOpenReleases.push({
              org,
              labId,
              modelId: m.id,
              lastModified: typeof m.lastModified === 'string' ? m.lastModified.slice(0, 10) : '',
              likes: Number(m.likes) || 0,
              downloads: Number(m.downloads) || 0,
              url: `https://huggingface.co/${m.id}`,
            });
          }
        }
      } catch (err) {
        hfErr = err instanceof Error ? err.message : String(err);
      }
    })
  );
  // Deduplicate quantized/mirror variants by taking top liked/recent per org, then sort by date
  const perOrgBest = [];
  for (const { org } of HF_ORGS) {
    const group = latestOpenReleases
      .filter((r) => r.org === org)
      .sort((a, b) => b.lastModified.localeCompare(a.lastModified) || b.likes - a.likes);
    if (group[0]) perOrgBest.push(group[0]);
    if (group[1] && group[1].likes >= 1000) perOrgBest.push(group[1]);
  }
  latestOpenReleases = perOrgBest
    .sort((a, b) => b.lastModified.localeCompare(a.lastModified) || b.likes - a.likes)
    .slice(0, 10);

  sources.push({
    id: 'huggingface-api',
    name: 'HuggingFace Hub Registry',
    status: hfOkCount > 0 ? 'ok' : 'fallback',
    count: latestOpenReleases.length,
    latencyMs: Date.now() - hfStart,
    ...(hfOkCount === 0 && hfErr ? { error: hfErr } : {}),
  });

  // 3. Epoch AI Notable Models CSV
  try {
    const { text, latencyMs } = await fetchText(
      'https://epoch.ai/data/notable_ai_models.csv',
      11000
    );
    const lines = text.trim().split(/\r?\n/);
    if (lines.length > 1) {
      const headers = parseCsvRow(lines[0]);
      const idxModel = headers.indexOf('Model');
      const idxOrg = headers.indexOf('Organization');
      const idxDate = headers.indexOf('Publication date');
      const idxParams = headers.indexOf('Parameters');
      const idxActive = headers.indexOf('Active parameters');
      const idxLink = headers.indexOf('Link');

      const parsedRows = [];
      for (let i = 1; i < lines.length; i += 1) {
        if (!lines[i]) continue;
        const cols = parseCsvRow(lines[i]);
        const date = cols[idxDate] || '';
        const model = cols[idxModel] || '';
        if (!model || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
        parsedRows.push({
          model,
          organization: cols[idxOrg] || '',
          date,
          parameters: formatParams(cols[idxParams]),
          activeParameters: formatParams(cols[idxActive]),
          url: cols[idxLink] || 'https://epoch.ai/data/notable-ai-models',
        });
      }
      epochNotableCount = parsedRows.length;
      latestEpochModels = parsedRows
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 8);
      sources.push({
        id: 'epoch-notable-csv',
        name: 'Epoch AI Notable Models',
        status: 'ok',
        count: latestEpochModels.length,
        latencyMs,
      });
    }
  } catch (err) {
    sources.push({
      id: 'epoch-notable-csv',
      name: 'Epoch AI Notable Models',
      status: 'fallback',
      count: 0,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 4. Official SWE-bench Verified Leaderboard JSON
  try {
    const { text, latencyMs } = await fetchText(
      'https://raw.githubusercontent.com/swe-bench/swe-bench.github.io/master/data/leaderboards.json',
      9000
    );
    const json = JSON.parse(text);
    const verified = json?.leaderboards?.find((b) => b.name === 'Verified');
    if (verified && Array.isArray(verified.results) && verified.results.length > 0) {
      const sorted = [...verified.results].sort(
        (a, b) => Number(b.resolved || 0) - Number(a.resolved || 0)
      );
      const top = sorted[0];
      sweBenchVerified = {
        topModel: top.name,
        resolvedPct: Number(top.resolved),
        submissionDate: top.date || '',
        url: 'https://www.swebench.com/',
      };
      sources.push({
        id: 'swebench-json',
        name: 'SWE-bench Verified JSON',
        status: 'ok',
        count: verified.results.length,
        latencyMs,
      });
    }
  } catch (err) {
    sources.push({
      id: 'swebench-json',
      name: 'SWE-bench Verified JSON',
      status: 'fallback',
      count: 0,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return {
    generatedAtIso: new Date().toISOString(),
    sources,
    latestAnnouncements,
    latestOpenReleases,
    latestEpochModels,
    benchmarkSnapshots: {
      sweBenchVerified,
      epochNotableCount,
    },
  };
}

// Standalone CLI execution
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dryRun = process.argv.includes('--dry-run');
  collectLiveSignals()
    .then(async (signals) => {
      console.log('=== Live Signals Sync Summary ===');
      for (const s of signals.sources) {
        console.log(`- ${s.name}: ${s.status} (items=${s.count}${s.latencyMs ? `, ${s.latencyMs}ms` : ''})`);
      }
      console.log(`Latest announcement: ${signals.latestAnnouncements[0]?.source} — ${signals.latestAnnouncements[0]?.title}`);
      console.log(`Latest HF release  : ${signals.latestOpenReleases[0]?.modelId} (${signals.latestOpenReleases[0]?.lastModified})`);
      if (!dryRun) {
        await fs.writeFile(
          path.join(DATA_DIR, 'live-signals.json'),
          JSON.stringify(signals, null, 2) + '\n',
          'utf8'
        );
        console.log('[ok] Wrote data/live-signals.json');
      } else {
        console.log('[dry-run] No files written.');
      }
    })
    .catch((err) => {
      console.error('[error]', err);
      process.exit(1);
    });
}
