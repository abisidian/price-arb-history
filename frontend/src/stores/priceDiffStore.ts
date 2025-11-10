import { makeAutoObservable, runInAction } from 'mobx';
import dayjs from 'dayjs';
import type { ExchangeMeta, PriceDiffPayload } from '@/types/api';
import type { PriceDiffQuery, ViewMode } from '@/types/query';
import {
  DEFAULT_EXCHANGE_A,
  DEFAULT_EXCHANGE_B,
  DEFAULT_SYMBOL,
  FALLBACK_EXCHANGES
} from '@/constants/exchanges';
import { fetchExchanges, fetchPriceDiff } from '@/services/api';
import { deriveSymbolForMarket, normalizeUserSymbolInput } from '@/utils/symbol';

type PickerRange = [dayjs.Dayjs | null, dayjs.Dayjs | null] | null;

const DEFAULT_TIMEFRAME: PriceDiffQuery['timeframe'] = '5m';
const DEFAULT_RANGE: [number, number] = [
  dayjs().subtract(1, 'day').valueOf(),
  dayjs().valueOf()
];

export class PriceDiffStore {
  exchangeOptions: ExchangeMeta[] = FALLBACK_EXCHANGES;
  query: PriceDiffQuery = {
    exchangeA: DEFAULT_EXCHANGE_A,
    exchangeB: DEFAULT_EXCHANGE_B,
    symbol: DEFAULT_SYMBOL,
    timeframe: DEFAULT_TIMEFRAME,
    dateRange: DEFAULT_RANGE,
    marketTypeA: 'spot',
    marketTypeB: 'spot'
  };
  viewMode: ViewMode = 'percent';
  loading = false;
  error: string | null = null;
  priceDiffData: PriceDiffPayload | null = null;
  private cache = new Map<string, PriceDiffPayload>();

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get rangePickerValue(): PickerRange {
    const [start, end] = this.query.dateRange ?? [];
    if (!start || !end) return null;
    return [dayjs(start), dayjs(end)];
  }

  get hasData(): boolean {
    return Boolean(this.priceDiffData?.dataPoints.length);
  }

  get normalizedSymbol(): string {
    return normalizeUserSymbolInput(this.query.symbol);
  }

  get derivedSymbolA(): string {
    return deriveSymbolForMarket(this.normalizedSymbol, this.query.marketTypeA);
  }

  get derivedSymbolB(): string {
    return deriveSymbolForMarket(this.normalizedSymbol, this.query.marketTypeB);
  }

  setViewMode(mode: ViewMode) {
    this.viewMode = mode;
  }

  updateQuery(patch: Partial<PriceDiffQuery>) {
    this.query = { ...this.query, ...patch };
  }

  updateDateRange(value: PickerRange) {
    if (value && value[0] && value[1]) {
      this.query = {
        ...this.query,
        dateRange: [value[0].valueOf(), value[1].valueOf()]
      };
    } else {
      this.query = { ...this.query, dateRange: undefined };
    }
  }

  async init() {
    await this.loadExchangeOptions();
  }

  private async loadExchangeOptions() {
    try {
      const data = await fetchExchanges();
      runInAction(() => {
        this.exchangeOptions = data;
      });
    } catch {
      // 静默失败，沿用FALLBACK列表
    }
  }

  private buildCacheKey(params: PriceDiffQuery): string {
    const rangeKey = params.dateRange
      ? `${params.dateRange[0]}-${params.dateRange[1]}`
      : 'all';
    return [
      params.exchangeA,
      params.marketTypeA,
      deriveSymbolForMarket(normalizeUserSymbolInput(params.symbol), params.marketTypeA),
      params.exchangeB,
      params.marketTypeB,
      deriveSymbolForMarket(normalizeUserSymbolInput(params.symbol), params.marketTypeB),
      params.timeframe,
      rangeKey
    ]
      .map((item) => item ?? '')
      .join('|');
  }

  async fetchPriceDiff(force = false): Promise<PriceDiffPayload> {
    if (!this.query.dateRange) {
      const errMsg = '请选择时间范围';
      this.error = errMsg;
      throw new Error(errMsg);
    }

    const cacheKey = this.buildCacheKey(this.query);
    if (!force && this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      this.priceDiffData = cached;
      return cached;
    }

    this.loading = true;
    this.error = null;

    try {
      const payload = {
        ...this.query,
        baseSymbol: this.normalizedSymbol,
        symbolA: this.derivedSymbolA,
        symbolB: this.derivedSymbolB
      };
      const data = await fetchPriceDiff(payload);
      runInAction(() => {
        this.priceDiffData = data;
        this.cache.set(cacheKey, data);
      });
      return data;
    } catch (error) {
      const raw =
        error instanceof Error ? error.message : '查询失败，请稍后重试';
      let message = raw;
      const match = /^([a-z0-9_-]+) does not have market symbol/i.exec(raw);
      if (match) {
        const exchangeName = match[1];
        message = `交易所 ${exchangeName} 不支持交易对 ${this.normalizedSymbol}，请确认所选现货/合约是否存在。`;
      }
      runInAction(() => {
        this.error = message;
        this.priceDiffData = null;
      });
      throw new Error(message);
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}

export const priceDiffStore = new PriceDiffStore();
