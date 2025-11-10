import type { MarketTypeOption } from '@/types/query';

export function normalizeUserSymbolInput(value: string): string {
  if (!value) return '';
  let formatted = value.toUpperCase().replace(/\s+/g, '');
  if (!formatted.includes('/')) {
    formatted = `${formatted}/USDT`;
  }
  const [base, rest] = formatted.split('/');
  const quote = rest ?? 'USDT';
  return `${base}/${quote}`.replace(/:{2,}/g, ':');
}

export function deriveSymbolForMarket(
  symbol: string,
  marketType: MarketTypeOption
): string {
  if (!symbol) return symbol;
  const upper = symbol.toUpperCase();
  if (marketType === 'spot') {
    return upper.includes(':') ? upper.split(':')[0] : upper;
  }
  if (upper.includes(':')) {
    return upper;
  }
  const [pair] = upper.split(' ');
  if (pair.includes(':')) {
    return pair;
  }
  return `${pair}:USDT`;
}
