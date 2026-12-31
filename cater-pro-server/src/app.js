import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import apiRouter from './routes/index.js';
import { ensureDatabase } from './middleware/ensureDatabase.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.disable('x-powered-by');

// Pending SG-2: the explicit JSON body-size limit value is not decided yet;
// Express's default limit applies until SG-2 is recorded.
app.use(express.json());

// A one-item allowlist (not a bare origin string) makes cors emit
// Access-Control-Allow-Origin only for the exact configured origin.
app.use(
  cors({
    origin: [config.clientOrigin],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  }),
);

app.use(requestLogger);

// ensureDatabase keeps the app ready for serverless hosts that import this
// exported app directly; traditional starts already connected in server.js.
app.use('/api/v1', ensureDatabase, apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
