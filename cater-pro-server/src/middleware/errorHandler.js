import { config } from '../config/env.js';
import AppError from '../utils/AppError.js';

function getStackFrames(stack) {
  if (typeof stack !== 'string') return '';
  // Omit the message line so a raw error message (which may embed connection
  // strings or other secrets) is never written to logs.
  return stack
    .split('\n')
    .filter((line) => /^\s+at\s/.test(line))
    .join('\n');
}

function logUnexpectedError(error, req) {
  const entry = {
    level: 'error',
    event: 'unhandled_error',
    requestId: req.id,
    method: req.method,
    path: req.path,
    name: error?.name || 'Error',
  };

  const frames = config.nodeEnv !== 'production' ? getStackFrames(error?.stack) : '';
  if (frames) {
    entry.stack = frames;
  }

  console.error(JSON.stringify(entry));
}

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    const body = { success: false, message: error.message };
    if (error.statusCode === 400 && Array.isArray(error.errors)) {
      body.errors = error.errors;
    }
    return res.status(error.statusCode).json(body);
  }

  if (error?.name === 'ZodError' && Array.isArray(error.issues)) {
    const errors = error.issues.map((issue) => ({
      field: Array.isArray(issue.path) ? issue.path.join('.') || 'body' : 'body',
      message: issue.message || 'Invalid value',
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (error?.name === 'ValidationError' && error.errors && typeof error.errors === 'object') {
    const errors = Object.values(error.errors).map((issue) => ({
      field: typeof issue?.path === 'string' ? issue.path : 'body',
      message: 'Invalid value',
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (error?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Resource already exists',
    });
  }

  if (error?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [
        {
          field: typeof error.path === 'string' ? error.path : 'id',
          message: 'Invalid value',
        },
      ],
    });
  }

  if (error instanceof SyntaxError && error.status === 400 && error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'body', message: 'Malformed JSON body' }],
    });
  }

  if (error?.type === 'entity.too.large' || error?.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Request payload too large',
    });
  }

  logUnexpectedError(error, req);
  return res.status(500).json({
    success: false,
    message: 'Something went wrong on our side',
  });
};

export default errorHandler;
