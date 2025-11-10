import { describe, expect, it, beforeEach, vi } from 'vitest';
import { fetchPriceDiffData } from '../src/services/priceDiffService';
import type { PriceCandle } from '../src/types/price';
import { fetchHistoricalPrices } from '../src/services/priceDataService';

vi.mock('../src/services/priceDataService', () => ({
  fetchHistoricalPrices: vi.fn()
}));

const mockedFetch = vi.mocked(fetchHistoricalPrices);

function buildCandle(timestamp: number, close: number): PriceCandle {
  return {
    timestamp,
    open: close,
    high: close,
    low: close,
    close,
    volume: 1
  };
}

describe('fetchPriceDiffData', () => {
  beforeEach(() => {
    mockedFetch.mockReset();
  });

  it('计算价差并返回统计信息', async () => {
    mockedFetch.mockResolvedValueOnce({
      exchangeId: 'binance',
      symbol: 'BTC/USDT',
      timeframe: '5m',
      candles: [buildCandle(0, 100), buildCandle(300000, 110)]
    });
    mockedFetch.mockResolvedValueOnce({
      exchangeId: 'okx',
      symbol: 'BTC/USDT',
      timeframe: '5m',
      candles: [buildCandle(0, 102), buildCandle(300000, 111)]
    });

    const result = await fetchPriceDiffData({
      exchangeA: 'binance',
      exchangeB: 'okx',
      symbol: 'btc/usdt',
      symbolA: 'btc/usdt',
      symbolB: 'btc/usdt:usdt',
      marketTypeA: 'spot',
      marketTypeB: 'swap',
      timeframe: '5m'
    });

    expect(result.symbol).toBe('BTC/USDT');
    expect(result.symbolA).toBe('BTC/USDT');
    expect(result.symbolB).toBe('BTC/USDT:USDT');
    expect(result.dataPoints).toHaveLength(2);
    expect(result.timeRange).toEqual({ startTime: 0, endTime: 300000 });
    expect(result.statistics.maxDiff).toBeCloseTo(2);
    expect(result.statistics.avgDiffPercent).toBeCloseTo(1.4545, 4);
  });

  it('数据不足时抛出错误', async () => {
    mockedFetch.mockResolvedValueOnce({
      exchangeId: 'binance',
      symbol: 'BTC/USDT',
      timeframe: '5m',
      candles: [buildCandle(0, 100)]
    });
    mockedFetch.mockResolvedValueOnce({
      exchangeId: 'okx',
      symbol: 'BTC/USDT',
      timeframe: '5m',
      candles: []
    });

    await expect(
      fetchPriceDiffData({
        exchangeA: 'binance',
        exchangeB: 'okx',
        symbol: 'BTC/USDT',
        symbolA: 'BTC/USDT',
        symbolB: 'BTC/USDT:USDT',
        timeframe: '5m'
      })
    ).rejects.toThrow('可用数据不足');
  });
});
