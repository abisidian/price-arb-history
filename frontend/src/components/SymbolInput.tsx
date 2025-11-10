import { Input, Typography } from 'antd';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const SymbolInput = ({ value, onChange }: Props) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Typography.Text strong>交易对</Typography.Text>
      <Input
        value={value}
        placeholder="例如 BTC/USDT"
        onChange={(e) => onChange(e.target.value)}
        size="large"
      />
      <Typography.Text type="secondary">
        输入资产或交易对（如 0G 或 BTC/USDT），系统会自动补全为所需格式，无需添加额外后缀。
      </Typography.Text>
    </div>
  );
};

export default SymbolInput;
