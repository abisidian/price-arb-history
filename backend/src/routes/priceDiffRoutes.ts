import { Router } from 'express';
import { fetchPriceDiffData } from '../services/priceDiffService';
import { SUPPORTED_EXCHANGE_IDS } from '../config/exchanges';
import type { ExchangeId, MarketType } from '../types/exchange';
import type { TimeFrame } from '../types/price';

const router = Router();
const DEFAULT_TIMEFRAME: TimeFrame = '5m';
const ALLOWED_TIMEFRAMES: TimeFrame[] = ['1m', '5m', '15m', '1h', '4h', '1d'];
const ALLOWED_MARKET_TYPES: MarketType[] = ['spot', 'swap'];

function parseTimestamp(value?: string | string[]): number | undefined {
  if (!value) return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

function parseTimeframe(value?: string | string[]): TimeFrame {
  if (!value || Array.isArray(value)) return DEFAULT_TIMEFRAME;
  const normalized = value.toLowerCase() as TimeFrame;
  return ALLOWED_TIMEFRAMES.includes(normalized)
    ? normalized
    : DEFAULT_TIMEFRAME;
}

function parseMarketType(value?: string | string[]): MarketType {
  if (!value || Array.isArray(value)) return 'spot';
  const normalized = value.toLowerCase() as MarketType;
  return ALLOWED_MARKET_TYPES.includes(normalized) ? normalized : 'spot';
}

router.get('/', async (req, res) => {
  const { exchangeA, exchangeB, symbol } = req.query as Record<
    string,
    string | undefined
  >;
  const timeframe = parseTimeframe(req.query.timeFrame as string | undefined);
  const startTime = parseTimestamp(req.query.startTime as string | undefined);
  const endTime = parseTimestamp(req.query.endTime as string | undefined);
  const marketTypeA = parseMarketType(req.query.marketTypeA as string | undefined);
  const marketTypeB = parseMarketType(req.query.marketTypeB as string | undefined);
  const symbolA =
    (req.query.symbolA as string | undefined) ?? (req.query.symbol as string | undefined);
  const symbolB =
    (req.query.symbolB as string | undefined) ?? (req.query.symbol as string | undefined);
  const baseSymbol =
    (req.query.baseSymbol as string | undefined) ?? (req.query.symbol as string | undefined);

  if (!exchangeA || !exchangeB || !symbol) {
    return res.status(400).json({
      success: false,
      error: 'exchangeA, exchangeB 与 symbol 为必填参数'
    });
  }

  if (
    !SUPPORTED_EXCHANGE_IDS.has(exchangeA as ExchangeId) ||
    !SUPPORTED_EXCHANGE_IDS.has(exchangeB as ExchangeId)
  ) {
    return res.status(400).json({
      success: false,
      error: '交易所不在支持列表中'
    });
  }

  if (startTime && endTime && startTime >= endTime) {
    return res.status(400).json({
      success: false,
      error: 'startTime 必须小于 endTime'
    });
  }

  try {
    const data = await fetchPriceDiffData({
      exchangeA: exchangeA as ExchangeId,
      exchangeB: exchangeB as ExchangeId,
      symbol: (baseSymbol ?? symbol).toUpperCase(),
      symbolA: symbolA?.toUpperCase(),
      symbolB: symbolB?.toUpperCase(),
      marketTypeA,
      marketTypeB,
      timeframe,
      startTime,
      endTime
    });

    return res.json({
      success: true,
      data
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return res.status(500).json({
      success: false,
      error: message
    });
  }
});

export default router;
