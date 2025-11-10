import { Card, Col, Row, Space, Tag, Typography } from 'antd';
import type { PriceDiffStatistics } from '@/types/api';
import type { ViewMode } from '@/types/query';
import dayjs from 'dayjs';

interface Props {
  stats: PriceDiffStatistics;
  viewMode: ViewMode;
  timeRange?: {
    startTime: number;
    endTime: number;
  };
  symbol?: string;
  labelA?: string;
  labelB?: string;
}

const metricLabels: Record<keyof PriceDiffStatistics, string> = {
  maxDiff: '最大价差',
  minDiff: '最小价差',
  avgDiff: '平均价差',
  maxDiffPercent: '最大价差百分比',
  minDiffPercent: '最小价差百分比',
  avgDiffPercent: '平均价差百分比'
};

const valueFormatter = (value: number, mode: ViewMode, isPercent?: boolean) => {
  if (Number.isNaN(value) || value === undefined || value === null) {
    return '--';
  }

  if (isPercent || mode === 'percent') {
    return `${value.toFixed(4)}%`;
  }

  return value.toFixed(4);
};

const getColor = (value: number) => {
  if (value > 0) return '#52c41a';
  if (value < 0) return '#f5222d';
  return '#d9d9d9';
};

const StatisticsDisplay = ({
  stats,
  viewMode,
  timeRange,
  symbol,
  labelA,
  labelB
}: Props) => {
  const items: Array<{
    key: keyof PriceDiffStatistics;
    isPercent?: boolean;
  }> = [
    { key: 'maxDiff' },
    { key: 'minDiff' },
    { key: 'avgDiff' },
    { key: 'maxDiffPercent', isPercent: true },
    { key: 'minDiffPercent', isPercent: true },
    { key: 'avgDiffPercent', isPercent: true }
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <div>
        <Space direction="vertical" size={4}>
          <Typography.Title level={5} style={{ margin: 0 }}>
            统计信息{symbol ? ` · ${symbol}` : ''}
          </Typography.Title>
          {(labelA || labelB) && (
            <Typography.Text type="secondary">
              对比：{labelA ?? 'A'} vs {labelB ?? 'B'}
            </Typography.Text>
          )}
          {timeRange && (
            <Typography.Text type="secondary">
              数据范围：{dayjs(timeRange.startTime).format('YYYY-MM-DD HH:mm')} ~{' '}
              {dayjs(timeRange.endTime).format('YYYY-MM-DD HH:mm')}
            </Typography.Text>
          )}
        </Space>
      </div>
      <Row gutter={[16, 16]}>
        {items.map(({ key, isPercent }) => {
          const value = stats[key];
          return (
            <Col xs={24} sm={12} lg={8} key={key}>
              <Card size="small">
                <Space direction="vertical" size={8}>
                  <Typography.Text type="secondary">
                    {metricLabels[key]}
                  </Typography.Text>
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {valueFormatter(value, viewMode, isPercent)}
                  </Typography.Title>
                  <Tag color={getColor(value)}>
                    {value > 0 ? '正向差价' : value < 0 ? '负向差价' : '无明显差价'}
                  </Tag>
                </Space>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Space>
  );
};

export default StatisticsDisplay;
