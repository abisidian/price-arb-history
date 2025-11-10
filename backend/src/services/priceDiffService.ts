import { fetchHistoricalPrices } from './priceDataService';
import type { ExchangeId, MarketType } from '../types/exchange';
import type {
  PriceCandle,
  PriceDiffPoint,
  PriceDiffResponse,
  PriceDiffStatistics,
  TimeFrame
} from '../types/price';

const MIN_REQUIRED_POINTS = 2;

function mapByTimestamp(candles: PriceCandle[]): Map<number, PriceCandle> {
  return candles.reduce<Map<number, PriceCandle>>((map, candle) => {
    map.set(candle.timestamp, candle);
    return map;
  }, new Map());
}

function computeStats(points: PriceDiffPoint[]): PriceDiffStatistics {
  const diffs = points.map((p) => p.priceDiff);
  const diffPercents = points.map((p) => p.priceDiffPercent);
  const avg = (values: number[]) =>
    values.length ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;

  return {
    maxDiff: Math.max(...diffs),
    minDiff: Math.min(...diffs),
    avgDiff: avg(diffs),
    maxDiffPercent: Math.max(...diffPercents),
    minDiffPercent: Math.min(...diffPercents),
    avgDiffPercent: avg(diffPercents)
  };
}

function alignData(
  candlesA: PriceCandle[],
  candlesB: PriceCandle[]
): PriceDiffPoint[] {
  const mapA = mapByTimestamp(candlesA);
  const mapB = mapByTimestamp(candlesB);
  const aligned: PriceDiffPoint[] = [];

  mapA.forEach((candleA, timestamp) => {
    const candleB = mapB.get(timestamp);
    if (!candleB) return;
    if (candleA.close <= 0) return;

    const priceDiff = candleB.close - candleA.close;
    const priceDiffPercent = (priceDiff / candleA.close) * 100;

    aligned.push({
      timestamp,
      priceA: candleA.close,
      priceB: candleB.close,
      priceDiff,
      priceDiffPercent
    });
  });

  return aligned.sort((a, b) => a.timestamp - b.timestamp);
}

interface FetchPriceDiffParams {
  exchangeA: ExchangeId;
  exchangeB: ExchangeId;
  symbol: string;
  symbolA?: string;
  symbolB?: string;
  marketTypeA?: MarketType;
  marketTypeB?: MarketType;
  timeframe: TimeFrame;
  startTime?: number;
  endTime?: number;
}

export async function fetchPriceDiffData(
  params: FetchPriceDiffParams
): Promise<PriceDiffResponse> {
  const [dataA, dataB] = await Promise.all([
    fetchHistoricalPrices({
      exchangeId: params.exchangeA,
      symbol: params.symbolA ?? params.symbol,
      timeframe: params.timeframe,
      startTime: params.startTime,
      endTime: params.endTime,
      marketType: params.marketTypeA
    }),
    fetchHistoricalPrices({
      exchangeId: params.exchangeB,
      symbol: params.symbolB ?? params.symbol,
      timeframe: params.timeframe,
      startTime: params.startTime,
      endTime: params.endTime,
      marketType: params.marketTypeB
    })
  ]);

  const alignedPoints = alignData(dataA.candles, dataB.candles);

  if (alignedPoints.length < MIN_REQUIRED_POINTS) {
    throw new Error('可用数据不足，无法计算价差');
  }

  const statistics = computeStats(alignedPoints);
  const timeRange = {
    startTime: alignedPoints[0].timestamp,
    endTime: alignedPoints[alignedPoints.length - 1].timestamp
  };

  return {
    symbol: params.symbol.toUpperCase(),
    symbolA: (params.symbolA ?? params.symbol).toUpperCase(),
    symbolB: (params.symbolB ?? params.symbol).toUpperCase(),
    timeframe: params.timeframe,
    timeRange,
    dataPoints: alignedPoints,
    statistics
  };
}
