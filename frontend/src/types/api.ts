import type { TimeframeOption } from '@/types/query';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface ExchangeMeta {
  id: string;
  name: string;
}

export interface PriceDiffPoint {
  timestamp: number;
  priceA: number;
  priceB: number;
  priceDiff: number;
  priceDiffPercent: number;
}

export interface PriceDiffStatistics {
  maxDiff: number;
  minDiff: number;
  avgDiff: number;
  maxDiffPercent: number;
  minDiffPercent: number;
  avgDiffPercent: number;
}

export interface PriceDiffPayload {
  symbol: string;
  symbolA: string;
  symbolB: string;
  timeframe: TimeframeOption;
  timeRange: {
    startTime: number;
    endTime: number;
  };
  dataPoints: PriceDiffPoint[];
  statistics: PriceDiffStatistics;
}
