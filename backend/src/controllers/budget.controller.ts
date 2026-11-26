import { Response } from 'express';
import { AuthRequest } from '../types';
import { BudgetService } from '../services/budget.service';

export class BudgetController {
  static async getBudgets(req: AuthRequest, res: Response): Promise<void> {
    try {
      const category = req.query.category as string | undefined;

      if (category) {
        const budget = await BudgetService.getBudgetByCategory(req.user!._id.toString(), category);
        res.status(200).json(budget);
        return;
      }

      const budgets = await BudgetService.getBudgets(req.user!._id.toString());
      res.status(200).json(budgets);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch budgets' });
    }
  }

  static async setBudget(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { category, limit_amount, period } = req.body;
      const budget = await BudgetService.setBudget(
        req.user!._id.toString(),
        category,
        limit_amount,
        period
      );
      res.status(200).json(budget);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to set budget' });
    }
  }
}
