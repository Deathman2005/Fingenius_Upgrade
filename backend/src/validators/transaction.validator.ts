import { Request, Response, NextFunction } from 'express';

export function validateTransaction(req: Request, res: Response, next: NextFunction): void {
  const { amount, type, category, date, note, merchant } = req.body;

  if (amount === undefined || typeof amount !== 'number' || isNaN(amount)) {
    res.status(400).json({ error: 'Valid numeric transaction amount is required' });
    return;
  }

  if (amount <= 0) {
    res.status(400).json({ error: 'Transaction amount must be a positive number greater than 0' });
    return;
  }

  if (amount > 1000000000) {
    res.status(400).json({ error: 'Transaction amount exceeds maximum permissible limit (₹1,000,000,000)' });
    return;
  }

  if (!type || !['income', 'expense'].includes(type)) {
    res.status(400).json({ error: 'Transaction type must be either "income" or "expense"' });
    return;
  }

  if (!category || typeof category !== 'string' || !category.trim()) {
    res.status(400).json({ error: 'Transaction category is required' });
    return;
  }

  if (category.trim().length > 50) {
    res.status(400).json({ error: 'Transaction category cannot exceed 50 characters' });
    return;
  }

  if (date !== undefined && date !== null) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Date must be a valid string in YYYY-MM-DD format' });
      return;
    }
  }

  if (note && typeof note === 'string' && note.length > 250) {
    res.status(400).json({ error: 'Transaction note cannot exceed 250 characters' });
    return;
  }

  if (merchant && typeof merchant === 'string' && merchant.length > 100) {
    res.status(400).json({ error: 'Merchant name cannot exceed 100 characters' });
    return;
  }

  // Prevent mass-assignment: explicitly whitelist accepted fields
  req.body = {
    amount,
    type,
    category: category.trim(),
    ...(date && { date: date.trim() }),
    ...(note && { note: String(note).trim() }),
    ...(merchant && { merchant: String(merchant).trim() }),
  };

  next();
}
