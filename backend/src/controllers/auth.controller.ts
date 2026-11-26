import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../types';
import { config } from '../config/environment';
import { verifySessionToken } from '../utils/token';
import { User } from '../models/User';
import { connectDB } from '../config/database';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: config.isProduction,
  sameSite: (config.isProduction ? 'none' : 'lax') as 'none' | 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});

export class AuthController {
  static async signup(req: Request, res: Response): Promise<void> {
    try {
      const { username, password, email, full_name } = req.body;
      const { user, token } = await AuthService.signup({ username, password, email, full_name });

      res.cookie('fingenius_session', token, getCookieOptions());
      res.status(201).json({
        success: true,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          tier: user.tier,
          role: user.role,
        },
        token,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Registration failed' });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;
      const { user, token } = await AuthService.login({ username, password });

      res.cookie('fingenius_session', token, getCookieOptions());
      res.status(200).json({
        success: true,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          tier: user.tier,
          role: user.role,
        },
        token,
      });
    } catch (error: any) {
      res.status(401).json({ error: error.message || 'Invalid credentials' });
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    try {
      let token = req.cookies?.fingenius_session;
      if (!token && req.headers.authorization?.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
      }

      if (token) {
        const payload = await verifySessionToken(token);
        if (payload?.userId) {
          await connectDB();
          await User.findByIdAndUpdate(payload.userId, { $inc: { tokenVersion: 1 } });
        }
      }
    } catch (err) {
      console.warn('[AuthController.logout] Notice: Token invalidation error during logout:', err);
    }

    res.clearCookie('fingenius_session', {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: (config.isProduction ? 'none' : 'lax') as 'none' | 'lax',
      path: '/',
    });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  }

  static async me(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    res.status(200).json({
      success: true,
      user: req.user,
      tier: req.user.tier,
    });
  }
}
