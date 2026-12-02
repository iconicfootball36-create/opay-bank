import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_MONNIFY_HOSTS = new Set(['https://api.monnify.com', 'https://sandbox.monnify.com']);

interface MonnifyBank {
  name: string;
  code: string;
  ussdTemplate?: string | null;
  baseUssdCode?: string | null;
  transferUssdTemplate?: string | null;
}

interface TokenCache {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: TokenCache | null = null;
let cachedBanks: { items: MonnifyBank[]; fetchedAt: number } | null = null;

function getMonnifyConfig() {
  const apiKey = (process.env.MONNIFY_API_KEY || '').trim();
  const secretKey = (process.env.MONNIFY_SECRET_KEY || '').trim();
  const rawBase = (process.env.MONNIFY_BASE_URL || 'https://api.monnify.com').trim().replace(/\/+$/, '');
  const baseUrl = ALLOWED_MONNIFY_HOSTS.has(rawBase) ? rawBase : 'https://api.monnify.com';
  return {
    configured: Boolean(apiKey && secretKey),
    apiKey,
    secretKey,
    baseUrl,
  };
}

async function getMonnifyAccessToken(): Promise<string> {
  const { configured, apiKey, secretKey, baseUrl } = getMonnifyConfig();
  if (!configured) {
    throw new Error('MONNIFY_NOT_CONFIGURED');
  }

  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.accessToken;
  }

  const credentials = Buffer.from(`${apiKey}:${secretKey}`).toString('base64');
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
  });

  const payload = (await res.json()) as {
    requestSuccessful?: boolean;
    responseMessage?: string;
    responseBody?: { accessToken?: string; expiresIn?: number };
  };

  if (!res.ok || !payload.requestSuccessful || !payload.responseBody?.accessToken) {
    cachedToken = null;
    throw new Error(payload.responseMessage || 'Monnify authentication failed');
  }

  const expiresInSec = payload.responseBody.expiresIn || 3600;
  cachedToken = {
    accessToken: payload.responseBody.accessToken,
    expiresAt: Date.now() + expiresInSec * 1000,
  };

  return cachedToken.accessToken;
}

async function fetchMonnifyBanks(force = false): Promise<MonnifyBank[]> {
  if (!force && cachedBanks && Date.now() - cachedBanks.fetchedAt < 3600_000) {
    return cachedBanks.items;
  }

  const { baseUrl } = getMonnifyConfig();
  const token = await getMonnifyAccessToken();
  const res = await fetch(`${baseUrl}/api/v1/banks`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const payload = (await res.json()) as {
    requestSuccessful?: boolean;
    responseBody?: MonnifyBank[];
  };

  if (res.ok && payload.requestSuccessful && Array.isArray(payload.responseBody)) {
    cachedBanks = { items: payload.responseBody, fetchedAt: Date.now() };
    return payload.responseBody;
  }

  return [];
}

function normalizeBankName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/plc|limited|ltd|nigeria|bank|mfb|microfinance/g, '');
}

async function resolveBankCodeForMonnify(bankCode: string, bankName?: string): Promise<string> {
  if (!bankName) return bankCode;
  try {
    const banks = await fetchMonnifyBanks();
    if (!banks.length) return bankCode;

    const exact = banks.find((b) => b.code === bankCode);
    if (exact) return exact.code;

    const target = normalizeBankName(bankName);
    const byName = banks.find((b) => {
      const candidate = normalizeBankName(b.name);
      return candidate === target || candidate.includes(target) || target.includes(candidate);
    });
    return byName?.code || bankCode;
  } catch {
    return bankCode;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/monnify/status', (_req, res) => {
    const { configured, baseUrl } = getMonnifyConfig();
    res.json({
      configured,
      environment: !configured ? 'unconfigured' : baseUrl.includes('sandbox') ? 'sandbox' : 'live',
    });
  });

  app.get('/api/monnify/banks', async (_req, res) => {
    const { configured } = getMonnifyConfig();
    if (!configured) {
      return res.json({ ok: false, configured: false, banks: [] });
    }
    try {
      const banks = await fetchMonnifyBanks();
      return res.json({ ok: true, configured: true, banks });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load Monnify banks';
      return res.status(502).json({ ok: false, configured: true, error: message, banks: [] });
    }
  });

  app.get('/api/monnify/resolve-account', async (req, res) => {
    const accountNumber = String(req.query.accountNumber || '').trim();
    const rawBankCode = String(req.query.bankCode || '').trim();
    const bankName = req.query.bankName ? String(req.query.bankName).trim() : undefined;

    if (!/^\d{10}$/.test(accountNumber)) {
      return res.status(400).json({ ok: false, error: 'Account number must be exactly 10 digits.' });
    }
    if (!/^\d{3,6}$/.test(rawBankCode)) {
      return res.status(400).json({ ok: false, error: 'Invalid bank code.' });
    }

    const { configured, baseUrl } = getMonnifyConfig();
    if (!configured) {
      return res.json({
        ok: false,
        configured: false,
        error: 'Monnify API keys are not configured on the server.',
      });
    }

    try {
      const token = await getMonnifyAccessToken();
      const resolvedBankCode = await resolveBankCodeForMonnify(rawBankCode, bankName);

      const url = new URL(`${baseUrl}/api/v2/disbursements/account/validate`);
      url.searchParams.set('accountNumber', accountNumber);
      url.searchParams.set('bankCode', resolvedBankCode);

      let response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        cachedToken = null;
        const freshToken = await getMonnifyAccessToken();
        response = await fetch(url.toString(), {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${freshToken}`,
          },
        });
      }

      const data = (await response.json()) as {
        requestSuccessful?: boolean;
        responseMessage?: string;
        responseBody?: {
          accountNumber?: string;
          accountName?: string;
          bankCode?: string;
          bankName?: string;
        } | null;
      };

      if (!response.ok || !data.requestSuccessful || !data.responseBody?.accountName) {
        return res.status(response.ok ? 404 : response.status).json({
          ok: false,
          configured: true,
          error: data.responseMessage || 'Could not verify this account number with the selected bank.',
        });
      }

      return res.json({
        ok: true,
        configured: true,
        accountNumber: data.responseBody.accountNumber || accountNumber,
        accountName: data.responseBody.accountName,
        bankCode: data.responseBody.bankCode || resolvedBankCode,
        bankName: data.responseBody.bankName || bankName,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Monnify account enquiry failed';
      return res.status(502).json({
        ok: false,
        configured: true,
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });

    // Vite 8 injects /@vite/client even when hmr/ws are false, which still attempts a WebSocket
    // connection to port 24678 and throws "WebSocket closed without opened." when blocked.
    app.use((req, res, next) => {
      if (req.url?.split('?')[0] !== '/@vite/client') {
        return next();
      }

      delete req.headers['if-none-match'];
      const origEnd = res.end.bind(res);
      const chunks: Buffer[] = [];

      res.write = ((chunk: Buffer | string, encoding?: BufferEncoding, cb?: (err?: Error | null) => void) => {
        if (chunk) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
        }
        if (typeof cb === 'function') cb();
        return true;
      }) as typeof res.write;

      res.end = ((chunk?: Buffer | string | (() => void), encoding?: BufferEncoding | (() => void), cb?: () => void) => {
        if (typeof chunk === 'function') {
          return origEnd(chunk);
        }
        if (chunk) {
          const enc = typeof encoding === 'string' ? encoding : undefined;
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc));
        }
        if (res.statusCode === 304 || chunks.length === 0) {
          return origEnd();
        }
        let body = Buffer.concat(chunks).toString('utf8');
        const startMarker = 'const transport = normalizeModuleRunnerTransport(';
        const endMarker = 'let willUnload = false;';
        const startIdx = body.indexOf(startMarker);
        const endIdx = startIdx !== -1 ? body.indexOf(endMarker, startIdx) : -1;
        if (startIdx !== -1 && endIdx !== -1) {
          body =
            body.slice(0, startIdx) +
            'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });\n' +
            body.slice(endIdx);
        }
        res.setHeader('Cache-Control', 'no-store');
        res.removeHeader('Content-Length');
        res.setHeader('Content-Length', Buffer.byteLength(body, 'utf8'));
        const callback = typeof encoding === 'function' ? encoding : cb;
        return origEnd(body, 'utf8', callback);
      }) as typeof res.end;

      return next();
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
