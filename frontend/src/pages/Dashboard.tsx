import {
  Alert,
  Card,
  Col,
  DatePicker,
  Empty,
  Form,
  message,
  Row,
  Select,
  Space,
  Typography
} from 'antd';
import type { RangePickerProps } from 'antd/es/date-picker';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';
import { useEffect, useMemo } from 'react';
import ExchangeSelector from '@/components/ExchangeSelector';
import MarketTypeSelect from '@/components/MarketTypeSelect';
import SymbolInput from '@/components/SymbolInput';
import QueryButton from '@/components/QueryButton';
import ViewToggle from '@/components/ViewToggle';
import PriceDiffChart from '@/components/PriceDiffChart';
import StatisticsDisplay from '@/components/StatisticsDisplay';
import type { TimeframeOption } from '@/types/query';
import { usePriceDiffStore } from '@/stores';

const { RangePicker } = DatePicker;

const TIMEFRAME_OPTIONS: { label: string; value: TimeframeOption }[] = [
  { label: '1 分钟', value: '1m' },
  { label: '5 分钟', value: '5m' },
  { label: '15 分钟', value: '15m' },
  { label: '1 小时', value: '1h' },
  { label: '4 小时', value: '4h' },
  { label: '1 天', value: '1d' }
];

const DashboardPage = observer(() => {
  const store = usePriceDiffStore();

  useEffect(() => {
    store.init();
  }, [store]);

  const handleQuery = async () => {
    try {
      await store.fetchPriceDiff();
      message.success('查询成功');
    } catch (err) {
      message.error(err instanceof Error ? err.message : '查询失败');
    }
  };

  const quickRanges = useMemo(
    () => [
      {
        label: '近6小时',
        value: [dayjs().subtract(6, 'hour'), dayjs()] as [dayjs.Dayjs, dayjs.Dayjs]
      },
      {
        label: '近24小时',
        value: [dayjs().subtract(1, 'day'), dayjs()] as [dayjs.Dayjs, dayjs.Dayjs]
      }
    ],
    []
  );

  const handleRangeChange: RangePickerProps['onChange'] = (values) => {
    if (values && values[0] && values[1]) {
      store.updateDateRange([values[0], values[1]]);
    } else {
      store.updateDateRange(null);
    }
  };

  const exchangeNameMap = useMemo(() => {
    const map = new Map<string, string>();
    store.exchangeOptions.forEach((item) => map.set(item.id, item.name));
    return map;
  }, [store.exchangeOptions]);

  const labelA = `${exchangeNameMap.get(store.query.exchangeA) ?? store.query.exchangeA} · ${
    store.query.marketTypeA === 'spot' ? '现货' : '合约'
  }`;
  const labelB = `${exchangeNameMap.get(store.query.exchangeB) ?? store.query.exchangeB} · ${
    store.query.marketTypeB === 'spot' ? '现货' : '合约'
  }`;
  const displaySymbol =
    store.normalizedSymbol?.split('/')[0]?.split(':')[0] ?? store.normalizedSymbol;

  return (
    <Space direction="vertical" size={24} style={{ width: '100%' }}>
      <Card>
        <Typography.Title level={4} style={{ marginBottom: 24 }}>
          查询条件
        </Typography.Title>
        <Form layout="vertical">
          <Row gutter={[24, 24]}>
            <Col xs={24} md={12} lg={6}>
              <Space direction="vertical" size={12} style={{ width: '100%' }}>
                <ExchangeSelector
                  label="交易所 A"
                  value={store.query.exchangeA}
                  options={store.exchangeOptions}
                  onChange={(value) => store.updateQuery({ exchangeA: value })}
                  disabledOptions={[store.query.exchangeB]}
                />
                <MarketTypeSelect
                  value={store.query.marketTypeA}
                  onChange={(value) => store.updateQuery({ marketTypeA: value })}
                />
              </Space>
            </Col>
            <Col xs={24} md={12} lg={6}>
              <Space direction="vertical" size={12} style={{ width: '100%' }}>
                <ExchangeSelector
                  label="交易所 B"
                  value={store.query.exchangeB}
                  options={store.exchangeOptions}
                  onChange={(value) => store.updateQuery({ exchangeB: value })}
                  disabledOptions={[store.query.exchangeA]}
                />
                <MarketTypeSelect
                  value={store.query.marketTypeB}
                  onChange={(value) => store.updateQuery({ marketTypeB: value })}
                />
              </Space>
            </Col>
            <Col xs={24} md={12} lg={6}>
              <SymbolInput
                value={store.query.symbol}
                onChange={(value) => store.updateQuery({ symbol: value })}
              />
            </Col>
            <Col xs={24} md={12} lg={6}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Typography.Text strong>时间粒度</Typography.Text>
                <Select<TimeframeOption>
                  value={store.query.timeframe}
                  options={TIMEFRAME_OPTIONS}
                  onChange={(value) => store.updateQuery({ timeframe: value })}
                  size="large"
                />
              </div>
            </Col>
            <Col xs={24} md={12} lg={8}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Typography.Text strong>时间范围</Typography.Text>
                <RangePicker
                  showTime
                  value={store.rangePickerValue}
                  onChange={handleRangeChange}
                  renderExtraFooter={() => (
                    <Space size={12}>
                      {quickRanges.map((preset) => (
                        <a
                          key={preset.label}
                          onClick={(e) => {
                            e.preventDefault();
                            store.updateDateRange(preset.value);
                          }}
                        >
                          {preset.label}
                        </a>
                      ))}
                    </Space>
                  )}
                  size="large"
                  style={{ width: '100%' }}
                />
              </div>
            </Col>
            <Col xs={24} md={12} lg={4}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Typography.Text strong>图表视图</Typography.Text>
                <ViewToggle value={store.viewMode} onChange={store.setViewMode} />
              </div>
            </Col>
            <Col xs={24} md={12} lg={4} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <QueryButton loading={store.loading} onClick={handleQuery} />
            </Col>
          </Row>
        </Form>
      </Card>

      <Card>
        <Typography.Title level={4}>价差趋势</Typography.Title>
        <Typography.Paragraph type="secondary">
          当前视图：{store.viewMode === 'percent' ? '价差百分比' : '绝对价差'}
        </Typography.Paragraph>
        {store.error && (
          <Alert
            style={{ marginBottom: 16 }}
            type="error"
            showIcon
            message="查询失败"
            description={store.error}
          />
        )}
        {store.priceDiffData && store.priceDiffData.dataPoints.length > 0 ? (
          <PriceDiffChart
            data={store.priceDiffData.dataPoints}
            viewMode={store.viewMode}
            loading={store.loading}
            labelA={labelA}
            labelB={labelB}
          />
        ) : (
          <Empty description="暂无数据，请先发起查询" />
        )}
      </Card>

      {store.priceDiffData && (
        <Card>
          <Typography.Title level={4}>统计信息</Typography.Title>
          <StatisticsDisplay
            stats={store.priceDiffData.statistics}
            viewMode={store.viewMode}
            timeRange={store.priceDiffData.timeRange}
            symbol={displaySymbol}
            labelA={labelA}
            labelB={labelB}
          />
        </Card>
      )}
    </Space>
  );
});

export default DashboardPage;
