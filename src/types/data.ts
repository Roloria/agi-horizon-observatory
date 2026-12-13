import type { AgiCondition, ExternalForecast, AgiCountdownResult } from '../../shared/agi-engine.mjs';

export type { AgiCondition, ExternalForecast, AgiCountdownResult };

export interface LabProfile {
  id: string;
  name: string;
  region: 'US' | 'CN';
  tier: string;
  flagship: string;
  secondaryModels: string;
  releaseWindow: string;
  weights: string;
  contextWindow: string;
  architecture: string;
  headlineMetrics: Array<{
    benchmark: string;
    value: string;
  }>;
  coreEdge: string;
  latestMilestone: string;
  agiStance: string;
  sourceUrl: string;
}

export interface ChangelogEntry {
  date: string;
  p50Days: number;
  p15Days: number;
  p80Days: number;
  targetP50?: string;
  targetP15?: string;
  targetP80?: string;
  deltaDays: number;
  backcast?: boolean;
  event: string;
  summary: string;
}

export interface AgiStateSnapshot extends AgiCountdownResult {
  deltaFromPreviousDays: number;
  lastUpdatedIso: string;
  syncLogs: string[];
}

export interface ForecastHistoryPoint {
  date: string;
  metaculus5121: string | null;
  metaculus5121Low: string | null;
  metaculus5121High: string | null;
  metaculus3479: string | null;
  labLeaders: string | null;
  modelP50: string | null;
  modelP15: string | null;
  modelP80: string | null;
  backcast?: boolean;
  auto?: boolean;
  milestoneZh: string;
  milestoneEn: string;
  noteZh: string;
  noteEn: string;
}

export interface LiveSignalsData {
  generatedAtIso: string;
  sources: Array<{
    id: string;
    name: string;
    status: 'ok' | 'fallback';
    count: number;
    latencyMs?: number;
    error?: string;
  }>;
  latestAnnouncements: Array<{
    source: string;
    category: string;
    title: string;
    date: string;
    url: string;
  }>;
  latestOpenReleases: Array<{
    org: string;
    labId: string;
    modelId: string;
    lastModified: string;
    likes: number;
    downloads: number;
    url: string;
  }>;
  latestEpochModels: Array<{
    model: string;
    organization: string;
    date: string;
    parameters: string | null;
    activeParameters: string | null;
    url: string;
  }>;
  benchmarkSnapshots: {
    sweBenchVerified: {
      topModel: string;
      resolvedPct: number;
      submissionDate: string;
      url: string;
    } | null;
    epochNotableCount: number | null;
  };
}
