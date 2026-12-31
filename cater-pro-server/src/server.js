import http from 'node:http';
import app from './app.js';
import { config } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

async function startServer() {
  await connectDB();

  const server = http.createServer(app);

  await new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once('error', onError);
    server.listen(config.port, () => {
      server.off('error', onError);
      resolve();
    });
  });

  console.log(
    JSON.stringify({
      level: 'info',
      event: 'server_started',
      env: config.nodeEnv,
      port: config.port,
    }),
  );

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(JSON.stringify({ level: 'info', event: 'server_stopping', signal }));
    server.close(async () => {
      try {
        await disconnectDB();
      } finally {
        process.exit(0);
      }
    });

    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

startServer().catch((error) => {
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'server_start_failed',
      name: error?.name || 'Error',
      message: error?.message || 'Startup failed',
    }),
  );
  process.exit(1);
});
