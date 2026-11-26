import { Budget } from '../models/Budget';
import { Transaction } from '../models/Transaction';
import { User } from '../models/User';

export class CronService {
  static async evaluateBudgetAlerts(): Promise<{
    dispatched: number;
    evaluated: number;
  }> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const startOfMonthStr = startOfMonth.toISOString().split('T')[0];

    const budgets = await Budget.find().populate('userId', 'username email');
    let notificationsDispatched = 0;

    for (const budget of budgets) {
      if (!budget.userId) continue;

      const transactions = await Transaction.find({
        userId: (budget.userId as any)._id,
        category: budget.category,
        type: 'expense',
        date: { $gte: startOfMonthStr },
      }).select('amount');

      const totalSpend = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
      const limit = budget.limit_amount || 0;
      if (limit <= 0) continue;

      const percentage = (totalSpend / limit) * 100;
      const userObj = budget.userId as any;
      const recipient = userObj.email || userObj.username || 'User';

      if (percentage >= 100) {
        console.log(`[Notification Alert] Exceeded: ${recipient} spent ₹${totalSpend} / ₹${limit} on ${budget.category}`);
        notificationsDispatched++;
      } else if (percentage >= 80) {
        console.log(`[Notification Warning] Nearing: ${recipient} reached ${Math.round(percentage)}% of ₹${limit} on ${budget.category}`);
        notificationsDispatched++;
      }
    }

    return {
      dispatched: notificationsDispatched,
      evaluated: budgets.length,
    };
  }

  static async downgradeExpiredSubscriptions(): Promise<{
    downgraded: number;
    totalChecked: number;
  }> {
    const now = new Date();
    const expiredUsers = await User.find({
      tier: 'premium',
      premiumExpiresAt: { $ne: null, $lte: now },
    });

    let downgraded = 0;
    for (const user of expiredUsers) {
      user.tier = 'free';
      await user.save();
      downgraded++;
      console.log(`[Cron] Downgraded expired subscription for user ${user.username} (${user._id}) to 'free'.`);
    }

    return {
      downgraded,
      totalChecked: expiredUsers.length,
    };
  }
}
