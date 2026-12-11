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
  deltaDays: number;
  event: string;
  summary: string;
}

export interface AgiStateSnapshot extends AgiCountdownResult {
  deltaFromPreviousDays: number;
  lastUpdatedIso: string;
  syncLogs: string[];
}
