import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AppLayout from '@/layouts/AppLayout';
import DashboardPage from '@/pages/Dashboard';
import { StoreProvider } from '@/stores';

function App() {
  return (
    <StoreProvider>
      <ConfigProvider
        locale={zhCN}
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: '#667eea',
            borderRadius: 8,
            colorBgContainer: '#fff',
            fontSize: 14
          }
        }}
      >
        <AppLayout>
          <DashboardPage />
        </AppLayout>
      </ConfigProvider>
    </StoreProvider>
  );
}

export default App;
