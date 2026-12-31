import mongoose from 'mongoose';
import { config } from './env.js';

// Shared across concurrent requests and, on serverless hosts, across warm
// invocations of the same function instance. Reset on failure or disconnect so
// a later request can retry with a fresh connection.
let connectionAttempt = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionAttempt) {
    connectionAttempt = mongoose
      .connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 10000,
      })
      .then(() => mongoose.connection)
      .catch(() => {
        // Never propagate the raw driver error: it can contain connection details.
        throw new Error('Database connection failed');
      })
      .finally(() => {
        connectionAttempt = null;
      });
  }

  return connectionAttempt;
}

export async function disconnectDB() {
  connectionAttempt = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
