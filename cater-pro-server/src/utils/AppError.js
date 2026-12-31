export class AppError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.status = statusCode;
    this.isOperational = true;

    if (Array.isArray(errors)) {
      this.errors = errors;
    }

    Error.captureStackTrace?.(this, AppError);
  }
}

export default AppError;
