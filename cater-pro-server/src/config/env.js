import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
dotenv.config({ path: envPath, quiet: true });

// Vercel Functions invoke the exported Express app directly instead of
// src/server.js and inject VERCEL=1 at runtime, so no listening PORT is needed.
const isVercelFunction = process.env.VERCEL === '1';
const REQUIRED_NAMES = ['NODE_ENV', 'CLIENT_ORIGIN', 'MONGODB_URI', 'BETTER_AUTH_URL'];
const READ_NAMES = [...REQUIRED_NAMES, 'PORT'];
const VALID_NODE_ENVS = ['development', 'test', 'production'];

const problems = [];

function read(name) {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

const raw = Object.fromEntries(READ_NAMES.map((name) => [name, read(name)]));

for (const name of REQUIRED_NAMES) {
  if (!raw[name]) {
    problems.push(`${name} is missing`);
  }
}

let nodeEnv;
if (raw.NODE_ENV) {
  if (!VALID_NODE_ENVS.includes(raw.NODE_ENV)) {
    problems.push('NODE_ENV must be one of development, test or production');
  } else {
    nodeEnv = raw.NODE_ENV;
  }
}

let port;
if (raw.PORT) {
  const parsed = Number(raw.PORT);
  if (!/^\d+$/.test(raw.PORT) || !Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    problems.push('PORT must be an integer between 1 and 65535');
  } else {
    port = parsed;
  }
} else if (isVercelFunction) {
  // Unused by Vercel Functions; keeps config.port a valid number for shared code.
  port = 3000;
} else {
  problems.push('PORT is missing');
}

function parseOrigin(name, value, requireHttps) {
  if (!value) return null;

  let url;
  try {
    url = new URL(value);
  } catch {
    problems.push(`${name} must be a valid URL origin`);
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    problems.push(`${name} must use http or https`);
    return null;
  }

  if (url.username || url.password || url.search || url.hash || value !== url.origin) {
    problems.push(`${name} must be an origin with no credentials, path, query, hash or trailing slash`);
    return null;
  }

  if (requireHttps) {
    if (url.protocol !== 'https:') {
      problems.push(`${name} must use https in production`);
      return null;
    }

    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1') {
      problems.push(`${name} must not use localhost in production`);
      return null;
    }
  }

  return url.origin;
}

const requireHttps = nodeEnv === 'production';
const clientOrigin = parseOrigin('CLIENT_ORIGIN', raw.CLIENT_ORIGIN, requireHttps);
const betterAuthUrl = parseOrigin('BETTER_AUTH_URL', raw.BETTER_AUTH_URL, requireHttps);

let mongodbUri;
if (raw.MONGODB_URI) {
  if (!raw.MONGODB_URI.startsWith('mongodb://') && !raw.MONGODB_URI.startsWith('mongodb+srv://')) {
    problems.push('MONGODB_URI must be a MongoDB connection string');
  } else {
    mongodbUri = raw.MONGODB_URI;
  }
}

if (problems.length > 0) {
  throw new Error(`Invalid server configuration: ${problems.join('; ')}`);
}

export const config = Object.freeze({
  nodeEnv,
  port,
  clientOrigin,
  mongodbUri,
  betterAuthUrl,
});

export default config;
