export interface AgiCondition {
  id: string;
  name: string;
  shortName: string;
  category: '核心认知能力' | '系统与工程能力' | '算力与安全门控';
  weight: number;
  score: number;
  assessedAt?: string;
  threshold: number;
  annualVelocity: number;
  fastVelocity: number;
  slowVelocity: number;
  status: '接近饱和' | '高速突破' | '关键瓶颈' | '系统约束';
  summary: string;
  keyBenchmarks: Array<{
    name: string;
    currentBest: string;
    leader: string;
    agiTarget: string;
  }>;
  recentBreakthroughs: string[];
  remainingBlockers: string[];
  sources: Array<{ label: string; url: string }>;
}

export interface ExternalForecast {
  id: string;
  source: string;
  category: '预测市场' | '实证外推' | '实验室领袖';
  definition: string;
  earlyDate: string;
  medianDate: string;
  lateDate: string;
  calibrationWeight: number;
  url: string;
  notes: string;
  liveMeta?: {
    questionId?: number;
    forecasters?: number;
    status?: string;
    lastSyncedAt?: string;
    sourceMode?: 'public-metadata' | 'live-authenticated' | 'curated-baseline';
  };
}

export interface ConditionHorizonBreakdown {
  id: string;
  name: string;
  shortName: string;
  category: string;
  score: number;
  projectedScore: number;
  threshold: number;
  gap: number;
  progressRatio: number;
  weight: number;
  normalizedWeight: number;
  fastYears: number;
  baseYears: number;
  slowYears: number;
  baseDays: number;
  fastDays: number;
  slowDays: number;
  isHardBottleneck: boolean;
}

export interface AgiCountdownResult {
  asOfDate: string;
  p50Days: number;
  p15Days: number;
  p80Days: number;
  targetDates: {
    p50: string;
    p15: string;
    p80: string;
  };
  compositeReadiness: number;
  compositeThreshold: number;
  criticalPathConditionId: string;
  criticalPathConditionName: string;
  criticalPathYears: number;
  internalModel: {
    p50Days: number;
    p15Days: number;
    p80Days: number;
    p50Years: number;
  };
  externalCalibration: {
    p50Days: number;
    p15Days: number;
    p80Days: number;
    p50Years: number;
    p15Years: number;
    p80Years: number;
  };
  calibrationBlend: {
    internalWeight: number;
    externalWeight: number;
  };
  conditionBreakdown: ConditionHorizonBreakdown[];
}

export function parseIsoDate(dateStr: string): Date;
export function formatIsoDate(dateObj: Date): string;
export function addDays(isoDate: string, days: number): string;
export function diffDays(fromIso: string, toIso: string): number;
export function computeConditionHorizons(
  conditions: AgiCondition[],
  weightOverrides?: Record<string, number>,
  velocityMultiplier?: number,
  asOfDate?: string | null
): ConditionHorizonBreakdown[];
export function computeExternalCalibration(
  forecasts: ExternalForecast[],
  asOfDate: string
): AgiCountdownResult['externalCalibration'];
export function computeAgiCountdown(params: {
  conditions: AgiCondition[];
  forecasts: ExternalForecast[];
  asOfDate: string;
  weightOverrides?: Record<string, number>;
  internalBlend?: number;
  velocityMultiplier?: number;
}): AgiCountdownResult;
