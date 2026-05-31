class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(e => e.message).join(', ');
  }
  if (err.code === 11000) { statusCode = 409; message = 'Duplicate entry'; }
  if (err.name === 'CastError') { statusCode = 400; message = `Invalid: ${err.value}`; }
  if (err.isAxiosError) {
    statusCode = err.response?.status || 502;
    message = `Upstream error: ${err.response?.data?.message || err.message}`;
  }

  console.error(`[ERROR] ${req.method} ${req.path} → ${statusCode}: ${message}`);
  res.status(statusCode).json({ status: 'error', statusCode, message });
};

module.exports = { AppError, errorHandler };
