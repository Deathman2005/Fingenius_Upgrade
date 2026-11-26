import { Request, Response, NextFunction } from 'express';
import { config } from '../config/environment';

const ALLOWED_ORIGINS = [
  config.frontendUrl,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

/**
 * Validates whether an origin or referer origin is authorized to communicate with the API.
 * Supports configured FRONTEND_URL, local development origins, and any Vercel deployment (*.vercel.app).
 */
export function isOriginAllowed(origin?: string): boolean {
  if (!origin) return false;

  const cleanOrigin = origin.replace(/\/$/, '').toLowerCase();
  const configuredFrontend = (config.frontendUrl || '').replace(/\/$/, '').toLowerCase();

  // 1. Exact match with configured FRONTEND_URL
  if (configuredFrontend && cleanOrigin === configuredFrontend) {
    return true;
  }

  // 2. Local development origins
  if (cleanOrigin === 'http://localhost:3000' || cleanOrigin === 'http://127.0.0.1:3000') {
    return true;
  }
  if (!config.isProduction && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin)) {
    return true;
  }

  // 3. Any Vercel deployment (*.vercel.app)
  if (cleanOrigin.endsWith('.vercel.app') || /^https:\/\/[a-z0-9_-]+\.vercel\.app$/.test(cleanOrigin)) {
    return true;
  }

  // 4. Render self-origin or preview
  if (cleanOrigin.endsWith('.onrender.com')) {
    return true;
  }

  return false;
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  // Always skip safe/read-only HTTP methods
  const stateChangingMethods = ['POST', 'PUT', 'DELETE', 'PATCH'];
  if (!stateChangingMethods.includes(req.method)) {
    return next();
  }

  // Skip Razorpay webhook endpoint (authenticated via HMAC-SHA256 signature)
  if (req.originalUrl?.includes('/api/razorpay/webhook') || req.path?.includes('/razorpay/webhook')) {
    return next();
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;

  // Extract effective origin from Origin or Referer header
  let requestOrigin = originHeader;
  if (!requestOrigin && refererHeader) {
    try {
      requestOrigin = new URL(refererHeader).origin;
    } catch {
      res.status(403).json({
        success: false,
        error: 'Cross-Site Request Forgery (CSRF) blocked: Malformed Referer header.',
        code: 'CSRF_BLOCKED',
      });
      return;
    }
  }

  // If a browser Origin or Referer is present, verify against allowed origins
  if (requestOrigin) {
    if (isOriginAllowed(requestOrigin)) {
      return next();
    }

    res.status(403).json({
      success: false,
      error: `Cross-Site Request Forgery (CSRF) blocked: Origin '${requestOrigin}' not allowed.`,
      code: 'CSRF_BLOCKED',
    });
    return;
  }

  // If no Origin or Referer is present, check if an ambient session cookie is attached
  if (req.cookies?.fingenius_session) {
    res.status(403).json({
      success: false,
      error: 'Cross-Site Request Forgery (CSRF) blocked: Missing Origin header for authenticated browser request.',
      code: 'CSRF_BLOCKED',
    });
    return;
  }

  // Non-cookie requests (e.g. Bearer authorization, mobile, tests, or cron jobs) proceed to normal auth
  next();
}
