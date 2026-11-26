import { Request } from 'express';
import { IUser } from '../models/User';

export interface SessionPayload {
  userId: string;
  username: string;
  tier: 'free' | 'premium';
  role: 'user' | 'admin';
  tokenVersion?: number;
  iat?: number;
  exp?: number;
}

export interface AuthRequest extends Request {
  user?: IUser;
  sessionUser?: SessionPayload;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
