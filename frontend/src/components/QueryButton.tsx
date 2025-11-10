import { Button } from 'antd';

interface Props {
  loading?: boolean;
  onClick: () => void;
}

const QueryButton = ({ loading, onClick }: Props) => (
  <Button
    type="primary"
    size="large"
    loading={loading}
    onClick={onClick}
    block
  >
    开始查询
  </Button>
);

export default QueryButton;
