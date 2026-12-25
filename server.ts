import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

type BrokerProviderId = 'SHOONYA' | 'GROWW';

interface BrokerStatusResponse {
  id: BrokerProviderId;
  provider: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'PENDING_CONFIG';
  credentialsConfigured: boolean;
  lastChecked: string;
  websocketStatus: 'OPEN' | 'CLOSED';
  executionPolicy: 'MANUAL_GROWW_ONLY';
  requiredEnvVars: string[];
  message: string;
}

function getBrokerStatus(providerId: BrokerProviderId = 'SHOONYA'): BrokerStatusResponse {
  if (providerId === 'GROWW') {
    const hasKey = Boolean(process.env.GROWW_API_KEY);
    const hasToken = Boolean(process.env.GROWW_ACCESS_TOKEN);
    const configured = hasKey && hasToken;
    return {
      id: 'GROWW',
      provider: 'Groww Trading API',
      status: configured ? 'PENDING_CONFIG' : 'DISCONNECTED',
      credentialsConfigured: configured,
      lastChecked: new Date().toISOString(),
      websocketStatus: 'CLOSED',
      executionPolicy: 'MANUAL_GROWW_ONLY',
      requiredEnvVars: ['GROWW_API_KEY', 'GROWW_ACCESS_TOKEN'],
      message: configured
        ? 'Groww API server environment variables detected. Complete token validation on backend to enable Live market feed.'
        : 'Authorized Groww API credentials are not configured on the backend server. Live Mode stays strictly disconnected and never substitutes Demo data.',
    };
  }

  const hasUserId = Boolean(process.env.SHOONYA_USER_ID);
  const hasVendorCode = Boolean(process.env.SHOONYA_VENDOR_CODE);
  const hasApiKey = Boolean(process.env.SHOONYA_API_KEY);
  const configured = hasUserId && hasVendorCode && hasApiKey;

  return {
    id: 'SHOONYA',
    provider: 'Shoonya (Finvasia)',
    status: configured ? 'PENDING_CONFIG' : 'DISCONNECTED',
    credentialsConfigured: configured,
    lastChecked: new Date().toISOString(),
    websocketStatus: 'CLOSED',
    executionPolicy: 'MANUAL_GROWW_ONLY',
    requiredEnvVars: ['SHOONYA_USER_ID', 'SHOONYA_VENDOR_CODE', 'SHOONYA_API_KEY', 'SHOONYA_IMEI'],
    message: configured
      ? 'Server environment variables detected. Complete TOTP session login via Shoonya OAuth/session endpoint to start live WebSocket stream.'
      : 'Authorized Shoonya API credentials are not configured on the backend server. Live Mode stays strictly disconnected and never substitutes Demo data.',
  };
}

function normalizeProvider(input?: unknown): BrokerProviderId {
  return String(input ?? '').toUpperCase() === 'GROWW' ? 'GROWW' : 'SHOONYA';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'Nifty AI Pro Max Backend', timestamp: new Date().toISOString() });
  });

  // Broker connection status for Shoonya or Groww (never exposes secrets)
  app.get('/api/broker/status', (req: Request, res: Response) => {
    const provider = normalizeProvider(req.query.provider);
    res.json({
      ...getBrokerStatus(provider),
      providers: {
        SHOONYA: getBrokerStatus('SHOONYA'),
        GROWW: getBrokerStatus('GROWW'),
      },
    });
  });

  // Validate a connection check attempt without storing raw credentials in client storage
  app.post('/api/broker/check', (req: Request, res: Response) => {
    const body = req.body as { providerId?: string; provider?: string };
    const providerId = normalizeProvider(body?.providerId ?? body?.provider);
    const status = getBrokerStatus(providerId);
    if (!status.credentialsConfigured) {
      res.status(503).json({
        ...status,
        message: `Backend environment missing ${status.requiredEnvVars.join(', ')}. Set them in server environment secrets before activating Live Mode.`,
      });
      return;
    }
    res.json(status);
  });

  // Strict live market endpoint: NEVER returns demo data when broker API is disconnected
  app.get('/api/market/live', (req: Request, res: Response) => {
    const status = getBrokerStatus(normalizeProvider(req.query.provider));
    res.status(503).json({
      error: 'DATA_UNAVAILABLE',
      status: 'DISCONNECTED',
      mode: 'LIVE',
      provider: status.provider,
      message: `Live market feed is unavailable because ${status.provider} WebSocket is disconnected. Demo data is never served on Live Mode.`,
      timestamp: new Date().toISOString(),
    });
  });

  // Strict live options chain endpoint
  app.get('/api/options/live', (_req: Request, res: Response) => {
    res.status(503).json({
      error: 'DATA_UNAVAILABLE',
      status: 'DISCONNECTED',
      mode: 'LIVE',
      message: 'Live Nifty Options Chain unavailable. Authorized broker session required before generating Live CALL/PUT signals.',
      signal: 'NO TRADE',
      timestamp: new Date().toISOString(),
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nifty AI Pro Max server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
