import { Request, Response } from 'express';
import crypto from 'crypto';
import { CronService } from '../services/cron.service';
import { config } from '../config/environment';

export class CronController {
  static async notifications(req: Request, res: Response): Promise<void> {
    try {
      const cronSecret = config.cronSecret;
      const authHeader = req.headers.authorization;

      if (cronSecret) {
        const expectedHeader = `Bearer ${cronSecret}`;
        const isHeaderValid =
          Boolean(authHeader) &&
          authHeader?.length === expectedHeader.length &&
          crypto.timingSafeEqual(Buffer.from(authHeader || ''), Buffer.from(expectedHeader));

        if (!isHeaderValid) {
          res.status(401).json({ error: 'Unauthorized: Invalid cron secret' });
          return;
        }
      } else if (config.isProduction) {
        res.status(500).json({ error: 'Server configuration error: CRON_SECRET is required in production' });
        return;
      }

      const budgetResult = await CronService.evaluateBudgetAlerts();
      const subscriptionResult = await CronService.downgradeExpiredSubscriptions();

      res.status(200).json({
        success: true,
        message: 'Daily monitoring and subscription maintenance completed successfully.',
        emails_dispatched: budgetResult.dispatched,
        total_budgets_evaluated: budgetResult.evaluated,
        subscriptions_downgraded: subscriptionResult.downgraded,
      });
    } catch (error: any) {
      console.error('[CronController] Error:', error);
      res.status(500).json({ error: error.message || 'Cron job execution failed' });
    }
  }
}
