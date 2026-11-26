import { Request, Response, NextFunction } from 'express';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[Unhandled Error]', err.message || err);

  if (err.message?.includes('CORS')) {
    res.status(403).json({
      error: 'Access denied by CORS policy',
      code: 'CORS_FORBIDDEN',
    });
    return;
  }

  if (err.name === 'ValidationError') {
    res.status(400).json({
      error: Object.values(err.errors).map((e: any) => e.message).join(', '),
    });
    return;
  }

  if (err.name === 'CastError') {
    res.status(400).json({
      error: `Invalid resource identifier: ${err.value}`,
    });
    return;
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}
