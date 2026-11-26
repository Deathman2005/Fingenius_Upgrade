import { Request, Response, NextFunction } from 'express';

/**
 * Deep sanitization function to strip MongoDB query operators ($gt, $ne, $where, etc.)
 * and path traversal characters (.) from request objects to prevent NoSQL injection.
 */
function sanitizeInput(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeInput);
  }

  if (typeof obj === 'object') {
    const cleanObj: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      // Reject or strip keys starting with $ or containing .
      if (key.startsWith('$') || key.includes('.')) {
        console.warn(`[NoSQL Sanitizer] Blocked suspicious key: "${key}"`);
        continue;
      }
      cleanObj[key] = sanitizeInput(obj[key]);
    }
    return cleanObj;
  }

  return obj;
}

export function noSqlSanitizer(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeInput(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeInput(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeInput(req.params);
  }
  next();
}
