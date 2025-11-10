import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import exchangeRoutes from './routes/exchangeRoutes';
import priceDiffRoutes from './routes/priceDiffRoutes';
import { warmupSupportedExchanges } from './services/exchangeManager';
import { setupGlobalProxy } from './utils/network';

dotenv.config();
setupGlobalProxy();

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;

app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/exchanges', exchangeRoutes);
app.use('/api/price-diff', priceDiffRoutes);

app.listen(PORT, () => {
  // 基础启动日志，便于调试
  console.log(`Price arbitrage backend listening on port ${PORT}`);
});

if (process.env.PREWARM_EXCHANGES !== 'false') {
  warmupSupportedExchanges()
    .then(() => {
      console.log('Supported exchanges warmed up');
    })
    .catch((error) => {
      console.warn('Failed to warmup exchanges', error);
    });
}
