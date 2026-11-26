import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { config } from './config/environment';
import apiRouter from './routes';
import { notFoundHandler, errorHandler } from './middleware/error.middleware';
import { csrfProtection } from './middleware/csrf.middleware';
import { noSqlSanitizer } from './middleware/sanitize.middleware';
import { apiLimiter } from './middleware/rateLimiter';

export function createApp(): Express {
  const app = express();

  // Security Headers via Helmet
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      frameguard: { action: 'deny' },
      noSniff: true,
      hsts: config.isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
    })
  );

  // Cross-Origin Resource Sharing (CORS) Whitelist
  const allowedOrigins = [
    config.frontendUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ].filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
        if (!origin) {
          return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        // In non-production, permit local development ports
        if (!config.isProduction) {
          const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
          if (isLocalhost) {
            return callback(null, true);
          }
        }

        // Strict rejection for unauthorized origins
        return callback(new Error('Not allowed by CORS policy'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-razorpay-signature'],
    })
  );

  // Cookie Parser
  app.use(cookieParser());

  // JSON Body Parser with raw body preservation for webhooks
  app.use(
    express.json({
      limit: '15mb',
      verify: (req: any, _res, buf) => {
        req.rawBody = buf.toString();
      },
    })
  );

  // URL-Encoded Parser
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Global NoSQL Operator Injection Sanitizer (strips $ and . keys from body/query/params)
  app.use(noSqlSanitizer);

  // CSRF Protection for state-changing browser requests
  app.use(csrfProtection);

  // Global Rate Limiter applied to all API endpoints
  app.use('/api', apiLimiter);

  // Primary API Routes
  app.use('/api', apiRouter);

  // Root Welcome Endpoint
  app.get('/', (_req, res) => {
    res.status(200).json({
      name: 'FinGenius API Server',
      version: '1.0.0',
      status: 'operational',
      docs: '/api/health',
    });
  });

  // 404 Handler
  app.use(notFoundHandler);

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
}
