import type { ExchangeId, MarketType } from './exchange';

export type TimeFrame = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';

export interface HistoricalPriceRequest {
  exchangeId: ExchangeId;
  symbol: string;
  timeframe: TimeFrame;
  startTime?: number;
  endTime?: number;
  limit?: number;
  marketType?: MarketType;
}

export interface PriceCandle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface HistoricalPriceResponse {
  exchangeId: ExchangeId;
  symbol: string;
  timeframe: TimeFrame;
  candles: PriceCandle[];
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

export interface PriceDiffResponse {
  symbol: string;
  symbolA: string;
  symbolB: string;
  timeframe: TimeFrame;
  timeRange: {
    startTime: number;
    endTime: number;
  };
  dataPoints: PriceDiffPoint[];
  statistics: PriceDiffStatistics;
}
