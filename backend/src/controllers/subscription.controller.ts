import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../types';
import { SubscriptionService } from '../services/subscription.service';

export class SubscriptionController {
  static async getSubscriptions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const subscriptions = await SubscriptionService.getSubscriptions(req.user!._id.toString());
      res.status(200).json(subscriptions);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch subscriptions' });
    }
  }

  static async addSubscription(req: AuthRequest, res: Response): Promise<void> {
    try {
      const subscription = await SubscriptionService.addSubscription(req.user!._id.toString(), req.body);
      res.status(201).json(subscription);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to add subscription' });
    }
  }

  static async updateSubscription(req: AuthRequest, res: Response): Promise<void> {
    try {
      const subscriptionId = (req.params.id || req.query.id || req.body.id) as string;
      if (!subscriptionId || typeof subscriptionId !== 'string' || !mongoose.Types.ObjectId.isValid(subscriptionId)) {
        res.status(400).json({ error: 'Valid subscription ID is required' });
        return;
      }

      const updated = await SubscriptionService.updateSubscription(
        req.user!._id.toString(),
        subscriptionId,
        req.body
      );

      if (!updated) {
        res.status(404).json({ error: 'Subscription not found or not owned by user' });
        return;
      }

      res.status(200).json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update subscription' });
    }
  }

  static async deleteSubscription(req: AuthRequest, res: Response): Promise<void> {
    try {
      const subscriptionId = (req.params.id || req.query.id) as string;
      if (!subscriptionId || typeof subscriptionId !== 'string' || !mongoose.Types.ObjectId.isValid(subscriptionId)) {
        res.status(400).json({ error: 'Valid subscription ID is required' });
        return;
      }

      const deleted = await SubscriptionService.deleteSubscription(
        req.user!._id.toString(),
        subscriptionId
      );

      if (!deleted) {
        res.status(404).json({ error: 'Subscription not found or not owned by user' });
        return;
      }

      res.status(200).json({ success: true, message: 'Subscription deleted' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete subscription' });
    }
  }
}
