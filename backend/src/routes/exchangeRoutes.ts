import { Router } from 'express';
import {
  checkExchangeHealth,
  listSupportedExchanges
} from '../services/exchangeManager';
import { SUPPORTED_EXCHANGE_IDS } from '../config/exchanges';
import type { ExchangeId } from '../types/exchange';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    success: true,
    data: listSupportedExchanges()
  });
});

router.get('/:exchangeId/health', async (req, res) => {
  const { exchangeId } = req.params as { exchangeId: ExchangeId };

  if (!SUPPORTED_EXCHANGE_IDS.has(exchangeId)) {
    return res.status(400).json({
      success: false,
      error: `不支持的交易所: ${exchangeId}`
    });
  }

  const health = await checkExchangeHealth(exchangeId);
  res.json({
    success: true,
    data: health
  });
});

export default router;
