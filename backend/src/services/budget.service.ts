import { Budget, IBudget } from '../models/Budget';

export class BudgetService {
  static async getBudgets(userId: string): Promise<IBudget[]> {
    return Budget.find({ userId });
  }

  static async getBudgetByCategory(userId: string, category: string): Promise<IBudget | null> {
    return Budget.findOne({ userId, category });
  }

  static async setBudget(
    userId: string,
    category: string,
    limitAmount: number,
    period: 'monthly' | 'yearly' = 'monthly'
  ): Promise<IBudget> {
    const budget = await Budget.findOneAndUpdate(
      { userId, category },
      { $set: { limit_amount: limitAmount, period } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return budget;
  }
}
