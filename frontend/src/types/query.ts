export type TimeframeOption = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';

export type ViewMode = 'absolute' | 'percent';
export type MarketTypeOption = 'spot' | 'swap';

export interface PriceDiffQuery {
  exchangeA: string;
  exchangeB: string;
  symbol: string;
  timeframe: TimeframeOption;
  dateRange?: [number, number];
  marketTypeA: MarketTypeOption;
  marketTypeB: MarketTypeOption;
}
