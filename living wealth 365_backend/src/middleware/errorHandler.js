import { ZodError } from 'zod';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: (err.issues || err.errors || []).map((e) => ({
        path: Array.isArray(e.path) ? e.path.join('.') : '',
        message: e.message,
      })),
    });
  }

  const statusCode = Number.isInteger(err?.status) ? err.status : 500;
  const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';

  if (statusCode >= 500) {
    console.error('[Unhandled Error]', err);
  } else {
    console.warn(`[HTTP ${statusCode}] ${errorMessage}`);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : errorMessage,
  });
}
