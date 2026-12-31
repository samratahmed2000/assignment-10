import { connectDB } from '../config/db.js';

// Serverless hosts invoke the exported Express app directly instead of
// src/server.js, so there is no startup database connection. This middleware
// guarantees a cached MongoDB connection before API routes run; when the app
// starts through src/server.js, connectDB() returns the open connection.
export const ensureDatabase = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
};

export default ensureDatabase;
