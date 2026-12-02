import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getMonnifyBanksPayload,
  getMonnifyStatusPayload,
  resolveMonnifyAccount,
} from './api/_lib/monnify.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/monnify/status', (_req, res) => {
    res.json(getMonnifyStatusPayload());
  });

  app.get('/api/monnify/banks', async (_req, res) => {
    const result = await getMonnifyBanksPayload();
    return res.status(result.status).json(result.body);
  });

  app.get('/api/monnify/resolve-account', async (req, res) => {
    const result = await resolveMonnifyAccount({
      accountNumber: String(req.query.accountNumber || ''),
      rawBankCode: String(req.query.bankCode || ''),
      bankName: req.query.bankName ? String(req.query.bankName) : undefined,
    });
    return res.status(result.status).json(result.body);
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
