import { Select, Typography } from 'antd';
import type { ExchangeMeta } from '@/types/api';

interface Props {
  label: string;
  value?: string;
  options: ExchangeMeta[];
  onChange: (value: string) => void;
  disabledOptions?: string[];
}

const ExchangeSelector = ({
  label,
  value,
  options,
  onChange,
  disabledOptions = []
}: Props) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Typography.Text strong>{label}</Typography.Text>
      <Select
        value={value}
        onChange={onChange}
        size="large"
        options={options.map((item) => ({
          label: item.name,
          value: item.id,
          disabled: disabledOptions.includes(item.id)
        }))}
        placeholder="选择交易所"
      />
    </div>
  );
};

export default ExchangeSelector;
