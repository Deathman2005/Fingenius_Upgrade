import { Request, Response, NextFunction } from 'express';

export function validateSubscription(req: Request, res: Response, next: NextFunction): void {
  const { name, amount, next_billing_date, category, billing_cycle, status } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Subscription name is required' });
    return;
  }

  if (name.trim().length > 100) {
    res.status(400).json({ error: 'Subscription name cannot exceed 100 characters' });
    return;
  }

  if (amount === undefined || typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
    res.status(400).json({ error: 'Subscription amount must be a positive number greater than 0' });
    return;
  }

  if (amount > 1000000000) {
    res.status(400).json({ error: 'Subscription amount exceeds maximum permissible limit' });
    return;
  }

  if (!next_billing_date) {
    res.status(400).json({ error: 'Subscription next billing date is required' });
    return;
  }

  const parsedDate = new Date(next_billing_date);
  if (isNaN(parsedDate.getTime())) {
    res.status(400).json({ error: 'Invalid next billing date format' });
    return;
  }

  if (category && typeof category === 'string' && category.trim().length > 50) {
    res.status(400).json({ error: 'Subscription category cannot exceed 50 characters' });
    return;
  }

  const validCycles = ['monthly', 'yearly', 'weekly', 'quarterly'];
  const cycle = billing_cycle && validCycles.includes(billing_cycle) ? billing_cycle : 'monthly';

  const validStatuses = ['active', 'paused', 'cancelled'];
  const stat = status && validStatuses.includes(status) ? status : 'active';

  // Prevent mass-assignment: explicitly whitelist accepted fields
  req.body = {
    name: name.trim(),
    amount,
    next_billing_date: parsedDate,
    category: category ? String(category).trim() : 'General',
    billing_cycle: cycle,
    status: stat,
  };

  next();
}
