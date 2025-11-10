import { Segmented } from 'antd';
import type { ViewMode } from '@/types/query';

interface Props {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}

const options: { label: string; value: ViewMode }[] = [
  { label: '绝对价差', value: 'absolute' },
  { label: '价差百分比', value: 'percent' }
];

const ViewToggle = ({ value, onChange }: Props) => (
  <Segmented
    options={options}
    value={value}
    onChange={(val) => onChange(val as ViewMode)}
  />
);

export default ViewToggle;
