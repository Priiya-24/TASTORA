import { handleTastyChat, handleTastyChatStream, type ChatRequestBody } from '../server/tastyService.ts';

interface ServerlessReq {
  method?: string;
  body?: ChatRequestBody | string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
  write: (chunk: string) => void;
  end: () => void;
  headersSent?: boolean;
  writableEnded?: boolean;
}

export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'INVALID_REQUEST', message: 'Method not allowed.' });
    return;
  }

  let parsedBody: ChatRequestBody = { message: '' };
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as ChatRequestBody;
    } catch {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Invalid JSON request body.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body;
  }

  const acceptHeader = Array.isArray(req.headers?.accept)
    ? req.headers.accept.join(',')
    : req.headers?.accept ?? '';
  const wantsStream =
    parsedBody.stream !== false &&
    (parsedBody.stream === true || acceptHeader.includes('text/event-stream'));

  if (!wantsStream) {
    const result = await handleTastyChat(parsedBody);
    res.status(result.status).json(result.body);
    return;
  }

  const writeSse = (event: string, data: unknown) => {
    if (!res.writableEnded) {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
  };

  await handleTastyChatStream(parsedBody, {
    onReady: () => {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
    },
    onChunk: (text) => writeSse('chunk', { text }),
    onDone: (meta) => {
      writeSse('done', meta);
      res.end();
    },
    onPreStreamError: (status, body) => {
      res.status(status).json(body);
    },
    onMidStreamError: (body) => {
      writeSse('error', body);
      res.end();
    },
  });
}
