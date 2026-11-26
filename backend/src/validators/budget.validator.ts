import { Request, Response, NextFunction } from 'express';

export function validateBudget(req: Request, res: Response, next: NextFunction): void {
  const { category, limit_amount, period } = req.body;

  if (!category || typeof category !== 'string' || !category.trim()) {
    res.status(400).json({ error: 'Budget category is required' });
    return;
  }

  if (category.trim().length > 50) {
    res.status(400).json({ error: 'Budget category cannot exceed 50 characters' });
    return;
  }

  if (limit_amount === undefined || typeof limit_amount !== 'number' || isNaN(limit_amount) || limit_amount <= 0) {
    res.status(400).json({ error: 'Budget limit amount must be a positive number greater than 0' });
    return;
  }

  if (limit_amount > 1000000000) {
    res.status(400).json({ error: 'Budget limit amount exceeds maximum permissible limit' });
    return;
  }

  const validPeriods = ['monthly', 'yearly'];
  const budgetPeriod = period && validPeriods.includes(period) ? period : 'monthly';

  // Prevent mass-assignment: explicitly whitelist accepted fields
  req.body = {
    category: category.trim(),
    limit_amount,
    period: budgetPeriod,
  };

  next();
}
