import { Select } from 'antd';
import type { MarketTypeOption } from '@/types/query';

interface Props {
  value: MarketTypeOption;
  onChange: (value: MarketTypeOption) => void;
}

const options = [
  { label: '现货', value: 'spot' },
  { label: '合约', value: 'swap' }
];

const MarketTypeSelect = ({ value, onChange }: Props) => (
  <Select<MarketTypeOption>
    value={value}
    options={options}
    onChange={onChange}
    size="large"
  />
);

export default MarketTypeSelect;
