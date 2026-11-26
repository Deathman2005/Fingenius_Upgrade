import { Request, Response, NextFunction } from 'express';
import { config } from '../config/environment';

const ALLOWED_ORIGINS = [
  config.frontendUrl,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

function isOriginAllowed(origin: string): boolean {
  if (ALLOWED_ORIGINS.includes(origin)) {
    return true;
  }

  // In non-production, allow localhost / 127.0.0.1 on any port
  if (!config.isProduction) {
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return true;
    }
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

  // Check Sec-Fetch-Site header if provided by browser
  const secFetchSite = req.headers['sec-fetch-site'];
  if (secFetchSite === 'cross-site') {
    res.status(403).json({
      success: false,
      error: 'Cross-Site Request Forgery (CSRF) blocked: Cross-site request rejected.',
      code: 'CSRF_BLOCKED',
    });
    return;
  }

  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;

  // Case 1: Origin header is present
  if (originHeader) {
    if (isOriginAllowed(originHeader)) {
      return next();
    }
    res.status(403).json({
      success: false,
      error: 'Cross-Site Request Forgery (CSRF) blocked: Origin not allowed.',
      code: 'CSRF_BLOCKED',
    });
    return;
  }

  // Case 2: Origin missing, check Referer
  if (refererHeader) {
    try {
      const refererOrigin = new URL(refererHeader).origin;
      if (isOriginAllowed(refererOrigin)) {
        return next();
      }
      res.status(403).json({
        success: false,
        error: 'Cross-Site Request Forgery (CSRF) blocked: Referer origin not allowed.',
        code: 'CSRF_BLOCKED',
      });
      return;
    } catch {
      res.status(403).json({
        success: false,
        error: 'Cross-Site Request Forgery (CSRF) blocked: Malformed Referer header.',
        code: 'CSRF_BLOCKED',
      });
      return;
    }
  }

  // Case 3: Neither Origin nor Referer is present
  // If an ambient cookie authentication token is attached, require Origin header to prevent CSRF
  if (req.cookies?.fingenius_session) {
    res.status(403).json({
      success: false,
      error: 'Cross-Site Request Forgery (CSRF) blocked: Missing Origin header for authenticated browser request.',
      code: 'CSRF_BLOCKED',
    });
    return;
  }

  // Non-cookie requests (e.g. Bearer authorization from mobile, tests, or cron jobs) proceed to normal auth
  next();
}
