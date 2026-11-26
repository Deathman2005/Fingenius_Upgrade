import { Request, Response, NextFunction } from 'express';

export function validateSignup(req: Request, res: Response, next: NextFunction): void {
  const { username, password, email } = req.body;

  if (!username || typeof username !== 'string') {
    res.status(400).json({ error: 'Username is required and must be a string' });
    return;
  }

  const cleanUsername = username.trim().toLowerCase();

  if (cleanUsername.length < 3 || cleanUsername.length > 30) {
    res.status(400).json({ error: 'Username must be between 3 and 30 characters' });
    return;
  }

  const usernameRegex = /^[a-z0-9_-]+$/;
  if (!usernameRegex.test(cleanUsername)) {
    res.status(400).json({ error: 'Username can only contain alphanumeric characters, underscores, and dashes' });
    return;
  }

  if (!password || typeof password !== 'string') {
    res.status(400).json({ error: 'Password is required and must be a string' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long' });
    return;
  }

  if (password.length > 128) {
    res.status(400).json({ error: 'Password cannot exceed 128 characters' });
    return;
  }

  if (email && typeof email === 'string') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      res.status(400).json({ error: 'Invalid email address format' });
      return;
    }
  }

  req.body.username = cleanUsername;
  next();
}

export function validateLogin(req: Request, res: Response, next: NextFunction): void {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  req.body.username = String(username).trim().toLowerCase();
  next();
}
