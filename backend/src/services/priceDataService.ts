import type { OHLCV } from 'ccxt';
import { getExchangeInstance } from './exchangeManager';
import { TTLCache } from './cache';
import { clampTimeRange, timeframeToMs } from '../utils/time';
import type {
  HistoricalPriceRequest,
  HistoricalPriceResponse,
  PriceCandle
} from '../types/price';

const CACHE_TTL_MS = 30_000;
const CACHE_MAX_SIZE = 200;
const MAX_BATCH_SIZE = 1000;
const DEFAULT_LIMIT = 500;
const priceCache = new TTLCache<string, PriceCandle[]>(
  CACHE_TTL_MS,
  CACHE_MAX_SIZE
);

function buildCacheKey(request: HistoricalPriceRequest): string {
  const { exchangeId, symbol, timeframe, startTime, endTime, limit, marketType } = request;
  return [
    exchangeId,
    marketType ?? 'spot',
    symbol,
    timeframe,
    startTime ?? '0',
    endTime ?? '0',
    limit ?? '0'
  ].join(':');
}

function normalizeCandle(candle: OHLCV): PriceCandle | null {
  const [timestamp, open, high, low, close, volume] = candle;
  if (
    typeof timestamp !== 'number' ||
    typeof open !== 'number' ||
    typeof high !== 'number' ||
    typeof low !== 'number' ||
    typeof close !== 'number' ||
    typeof volume !== 'number'
  ) {
    return null;
  }

  if (!Number.isFinite(open + high + low + close)) {
    return null;
  }

  return {
    timestamp,
    open,
    high,
    low,
    close,
    volume: Number.isFinite(volume) ? volume : 0
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= retries) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt > retries) break;
      const delay = Math.min(2000, 500 * attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

function filterByRange(
  candles: PriceCandle[],
  startTime?: number,
  endTime?: number
): PriceCandle[] {
  return candles.filter((candle) => {
    const afterStart = startTime ? candle.timestamp >= startTime : true;
    const beforeEnd = endTime ? candle.timestamp <= endTime : true;
    return afterStart && beforeEnd;
  });
}

async function fetchCandlesFromExchange(
  request: HistoricalPriceRequest
): Promise<PriceCandle[]> {
  const exchange = getExchangeInstance(request.exchangeId, request.marketType ?? 'spot');
  const timeframeMs = timeframeToMs(request.timeframe);
  const { startTime, endTime } = clampTimeRange(
    request.timeframe,
    request.startTime,
    request.endTime
  );
  const effectiveEnd = endTime ?? Date.now();

  let since = startTime ?? effectiveEnd - timeframeMs * DEFAULT_LIMIT;
  let remaining =
    request.limit ??
    Math.ceil(Math.max(effectiveEnd - since, timeframeMs) / timeframeMs);

  const candles: PriceCandle[] = [];

  while (remaining > 0) {
    const fetchLimit = Math.min(MAX_BATCH_SIZE, remaining);
    // 为防止请求超出范围，确保since不超过endTime
    const batch = await withRetry(() =>
      exchange.fetchOHLCV(request.symbol, request.timeframe, since, fetchLimit)
    );

    if (!batch.length) {
      break;
    }

    for (const item of batch) {
      const normalized = normalizeCandle(item);
      if (normalized) {
        candles.push(normalized);
      }
    }

    remaining -= batch.length;
    const lastTimestamp = batch[batch.length - 1]?.[0];
    if (typeof lastTimestamp !== 'number') {
      break;
    }
    since = lastTimestamp + timeframeMs;

    if (since >= effectiveEnd) {
      break;
    }
  }

  return candles;
}

export async function fetchHistoricalPrices(
  request: HistoricalPriceRequest
): Promise<HistoricalPriceResponse> {
  const cacheKey = buildCacheKey(request);

  if (priceCache.has(cacheKey)) {
    return {
      exchangeId: request.exchangeId,
      symbol: request.symbol,
      timeframe: request.timeframe,
      candles: filterByRange(
        priceCache.get(cacheKey)!,
        request.startTime,
        request.endTime
      )
    };
  }

  const candles = await fetchCandlesFromExchange(request);
  const sortedCandles = candles.sort((a, b) => a.timestamp - b.timestamp);

  priceCache.set(cacheKey, sortedCandles);

  return {
    exchangeId: request.exchangeId,
    symbol: request.symbol,
    timeframe: request.timeframe,
    candles: filterByRange(
      sortedCandles,
      request.startTime,
      request.endTime
    )
  };
}
