import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleTastyChat, handleTastyChatStream } from './server/tastyService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'TASTORA' });
  });

  app.post('/api/chat', async (req, res) => {
    const wantsStream =
      req.body?.stream !== false &&
      (req.body?.stream === true || req.headers.accept?.includes('text/event-stream'));

    if (!wantsStream) {
      try {
        const result = await handleTastyChat(req.body ?? {});
        res.status(result.status).json(result.body);
      } catch (err) {
        console.error('Unexpected /api/chat failure:', err);
        res.status(500).json({
          error: 'UPSTREAM_ERROR',
          message: 'An unexpected error occurred while connecting to TASTY.',
        });
      }
      return;
    }

    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) {
        abortController.abort();
      }
    });

    const writeSse = (event: string, data: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };

    try {
      await handleTastyChatStream(
        req.body ?? {},
        {
          onReady: () => {
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');
            res.flushHeaders();
          },
          onChunk: (text) => writeSse('chunk', { text }),
          onDone: (meta) => {
            writeSse('done', meta);
            if (!res.writableEnded) res.end();
          },
          onPreStreamError: (status, body) => {
            if (!res.headersSent) {
              res.status(status).json(body);
            }
          },
          onMidStreamError: (body) => {
            writeSse('error', body);
            if (!res.writableEnded) res.end();
          },
        },
        abortController.signal
      );
    } catch (err) {
      console.error('Unexpected /api/chat stream failure:', err);
      if (!res.headersSent) {
        res.status(500).json({
          error: 'UPSTREAM_ERROR',
          message: 'An unexpected error occurred while connecting to TASTY.',
        });
      } else {
        writeSse('error', {
          error: 'UPSTREAM_ERROR',
          message: 'Connection interrupted while streaming TASTY response.',
        });
        if (!res.writableEnded) res.end();
      }
    } finally {
      if (res.headersSent && !res.writableEnded) {
        res.end();
      }
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TASTORA server running at http://localhost:${PORT}`);
  });
}

startServer();
