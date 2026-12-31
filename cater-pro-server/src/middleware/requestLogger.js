import { randomUUID } from 'node:crypto';

// Minimal safe request metadata log. Logger package/format/retention remain Pending SG-4.
export const requestLogger = (req, res, next) => {
  req.id = randomUUID();
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(
      JSON.stringify({
        level: 'info',
        event: 'request',
        requestId: req.id,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      }),
    );
  });

  next();
};

export default requestLogger;
