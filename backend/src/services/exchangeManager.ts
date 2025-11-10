import ccxt, { type Exchange } from 'ccxt';
import { SUPPORTED_EXCHANGE_IDS, SUPPORTED_EXCHANGES } from '../config/exchanges';
import type { ExchangeId, ExchangeMetadata, MarketType } from '../types/exchange';

type ExchangeCacheKey = `${ExchangeId}:${MarketType}`;
type ExchangeCache = Map<ExchangeCacheKey, Exchange>;

const exchangeCache: ExchangeCache = new Map();

const ccxtConstructors = ccxt as unknown as Record<string, typeof ccxt.Exchange>;

function resolveProxy(): string | undefined {
  return (
    process.env.HTTPS_PROXY ??
    process.env.https_proxy ??
    process.env.HTTP_PROXY ??
    process.env.http_proxy
  );
}

function buildCacheKey(exchangeId: ExchangeId, marketType: MarketType): ExchangeCacheKey {
  return `${exchangeId}:${marketType}`;
}

function createExchange(exchangeId: ExchangeId, marketType: MarketType): Exchange {
  const ExchangeCtor = ccxtConstructors[exchangeId];

  if (!ExchangeCtor) {
    throw new Error(`不支持的交易所: ${exchangeId}`);
  }

  const instance = new ExchangeCtor({
    enableRateLimit: true,
    timeout: 10000,
    options: {
      defaultType: marketType === 'swap' ? 'swap' : 'spot',
      recvWindow: 5000
    }
  });

  const proxyUrl = resolveProxy();
  if (proxyUrl) {
    instance.httpsProxy = proxyUrl;
  }

  return instance;
}

export function getExchangeInstance(
  exchangeId: ExchangeId,
  marketType: MarketType = 'spot'
): Exchange {
  if (!SUPPORTED_EXCHANGE_IDS.has(exchangeId)) {
    throw new Error(`交易所 ${exchangeId} 未在支持列表中`);
  }

  const cacheKey = buildCacheKey(exchangeId, marketType);

  if (!exchangeCache.has(cacheKey)) {
    exchangeCache.set(cacheKey, createExchange(exchangeId, marketType));
  }

  return exchangeCache.get(cacheKey)!;
}

export async function checkExchangeHealth(
  exchangeId: ExchangeId
): Promise<{ exchangeId: ExchangeId; ok: boolean; message?: string }> {
  try {
    const exchange = getExchangeInstance(exchangeId);

    if (typeof exchange.fetchStatus === 'function') {
      const status = await exchange.fetchStatus();
      const ok = status.status === 'ok' || status.status === 'online';
      return {
        exchangeId,
        ok,
        message: ok ? undefined : status.status ?? 'unknown'
      };
    }

    await exchange.loadMarkets();
    return { exchangeId, ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    return { exchangeId, ok: false, message };
  }
}

export async function warmupSupportedExchanges(): Promise<void> {
  await Promise.all(
    SUPPORTED_EXCHANGES.map(async ({ id }) => {
      try {
        const exchange = getExchangeInstance(id as ExchangeId, 'spot');
        await exchange.loadMarkets();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : JSON.stringify(error);
        console.warn(`交易所 ${id} 预热失败: ${message}`);
      }
    })
  );
}

export function listSupportedExchanges(): ExchangeMetadata[] {
  return SUPPORTED_EXCHANGES;
}
