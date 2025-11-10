import ReactECharts from 'echarts-for-react';
import type { PriceDiffPoint } from '@/types/api';
import type { ViewMode } from '@/types/query';
import dayjs from 'dayjs';

interface Props {
  data: PriceDiffPoint[];
  viewMode: ViewMode;
  loading?: boolean;
  labelA?: string;
  labelB?: string;
}

const PriceDiffChart = ({ data, viewMode, loading, labelA, labelB }: Props) => {
  const seriesData = data.map((point) => [
    point.timestamp,
    viewMode === 'percent' ? point.priceDiffPercent : point.priceDiff
  ]);

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter(params: any) {
        const item = params[0];
        if (!item) return '';
        const point = data[item.dataIndex];
        const time = dayjs(point.timestamp).format('YYYY-MM-DD HH:mm');
        const diffLabel =
          viewMode === 'percent'
            ? `${point.priceDiffPercent.toFixed(4)}%`
            : point.priceDiff.toFixed(4);
        return `
          <div>
            <div>${time}</div>
            <div>${labelA ?? '交易所A'}：${point.priceA.toFixed(2)}</div>
            <div>${labelB ?? '交易所B'}：${point.priceB.toFixed(2)}</div>
            <div>价差：${diffLabel}</div>
          </div>
        `;
      }
    },
    grid: { left: 50, right: 20, bottom: 40, top: 40 },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLabel: {
        formatter: (value: number) => dayjs(value).format('MM-DD HH:mm')
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) =>
          viewMode === 'percent' ? `${value.toFixed(2)}%` : value.toFixed(2)
      }
    },
    series: [
      {
        type: 'line',
        data: seriesData,
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 2,
          color: '#667eea'
        },
        areaStyle: {
          color: 'rgba(102, 126, 234, 0.15)'
        }
      }
    ]
  };

  return (
    <ReactECharts
      option={option}
      notMerge
      style={{ width: '100%', height: 420 }}
      showLoading={loading}
    />
  );
};

export default PriceDiffChart;
