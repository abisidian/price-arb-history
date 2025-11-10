export interface ExchangeMetadata {
  id: ExchangeId;
  name: string;
  requiresApiKey?: boolean;
}

export type ExchangeId = 'binance' | 'okx' | 'bybit' | 'huobi' | 'kucoin';

export type MarketType = 'spot' | 'swap';
