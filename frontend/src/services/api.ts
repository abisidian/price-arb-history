import axios from 'axios';
import type { ApiResponse, ExchangeMeta, PriceDiffPayload } from '@/types/api';
import type { PriceDiffQuery } from '@/types/query';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api',
  timeout: 15000
});

export async function fetchExchanges(): Promise<ExchangeMeta[]> {
  const { data } = await apiClient.get<ApiResponse<ExchangeMeta[]>>('/exchanges');
  return data.data;
}

export interface PriceDiffRequestPayload extends PriceDiffQuery {
  symbolA: string;
  symbolB: string;
  baseSymbol: string;
}

export async function fetchPriceDiff(
  params: PriceDiffRequestPayload
): Promise<PriceDiffPayload> {
  try {
    const { data } = await apiClient.get<ApiResponse<PriceDiffPayload>>(
      '/price-diff',
      {
        params: {
          exchangeA: params.exchangeA,
          exchangeB: params.exchangeB,
          symbol: params.baseSymbol,
          symbolA: params.symbolA,
          symbolB: params.symbolB,
          baseSymbol: params.baseSymbol,
          marketTypeA: params.marketTypeA,
          marketTypeB: params.marketTypeB,
          timeFrame: params.timeframe,
          startTime: params.dateRange?.[0],
          endTime: params.dateRange?.[1]
        }
      }
    );

    return data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiMessage = (error.response?.data as ApiResponse<unknown> | undefined)?.error;
      if (apiMessage) {
        throw new Error(apiMessage);
      }
    }

    throw error instanceof Error ? error : new Error('查询失败，请稍后重试');
  }
}
