import type { ExchangeId, ExchangeMetadata } from '../types/exchange';

export const SUPPORTED_EXCHANGES: ExchangeMetadata[] = [
  { id: 'binance', name: 'Binance' },
  { id: 'okx', name: 'OKX' },
  { id: 'bybit', name: 'Bybit' },
  { id: 'huobi', name: 'Huobi' },
  { id: 'kucoin', name: 'KuCoin' }
];

export const SUPPORTED_EXCHANGE_IDS = new Set<ExchangeId>(
  SUPPORTED_EXCHANGES.map((exchange) => exchange.id)
);
