import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { verifySessionToken } from '../utils/token';
import { User } from '../models/User';
import { connectDB } from '../config/database';

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    let token = req.cookies?.fingenius_session;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401).json({ error: 'Unauthorized: No active session' });
      return;
    }

    const payload = await verifySessionToken(token);
    if (!payload || !payload.userId) {
      res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
      return;
    }

    await connectDB();
    const user = await User.findById(payload.userId);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: User account not found' });
      return;
    }

    // Verify token version for immediate revocation on logout
    if (
      payload.tokenVersion !== undefined &&
      user.tokenVersion !== undefined &&
      payload.tokenVersion !== user.tokenVersion
    ) {
      res.status(401).json({
        error: 'Unauthorized: Session revoked. Please log in again.',
        code: 'SESSION_REVOKED',
      });
      return;
    }

    req.user = user;
    req.sessionUser = payload;
    next();
  } catch (error) {
    console.error('[Auth Middleware] Verification error:', error);
    res.status(401).json({ error: 'Unauthorized: Session verification failed' });
  }
}

export async function requirePremium(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    return authenticate(req, res, async () => {
      await enforcePremium(req, res, next);
    });
  }

  await enforcePremium(req, res, next);
}

async function enforcePremium(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Check if subscription has expired
  if (user.tier === 'premium' && user.premiumExpiresAt && new Date(user.premiumExpiresAt).getTime() <= Date.now()) {
    try {
      user.tier = 'free';
      await user.save();
    } catch (saveErr) {
      console.warn('[requirePremium] Failed to persist tier downgrade:', saveErr);
    }

    res.status(403).json({
      error: 'Forbidden: FinGenius Premium subscription has expired. Please renew.',
      code: 'PREMIUM_EXPIRED',
    });
    return;
  }

  if (user.tier !== 'premium') {
    res.status(403).json({
      error: 'Forbidden: FinGenius Premium subscription is required for this feature.',
      code: 'PREMIUM_REQUIRED',
    });
    return;
  }

  next();
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    return authenticate(req, res, () => {
      if (req.user?.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden: Admin privileges required' });
        return;
      }
      next();
    });
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: Admin privileges required' });
    return;
  }

  next();
}
