import { Layout, Typography } from 'antd';
import type { PropsWithChildren } from 'react';

const { Header, Content } = Layout;

const headerStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
  padding: '24px 32px'
};

const contentStyle: React.CSSProperties = {
  width: '100%'
};

const AppLayout = ({ children }: PropsWithChildren) => {
  return (
    <Layout className="app-shell">
      <Header className="app-header" style={headerStyle}>
        <Typography.Title level={3} style={{ color: '#fff', margin: 0 }}>
          交易所历史差价监控
        </Typography.Title>
        <Typography.Text style={{ color: 'rgba(255,255,255,0.75)' }}>
          对比多个交易所的历史报价，捕捉潜在套利机会
        </Typography.Text>
      </Header>
      <Content className="app-content" style={contentStyle}>
        {children}
      </Content>
    </Layout>
  );
};

export default AppLayout;
