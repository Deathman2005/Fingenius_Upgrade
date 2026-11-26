import { Subscription, ISubscription } from '../models/Subscription';

export class SubscriptionService {
  static async getSubscriptions(userId: string): Promise<ISubscription[]> {
    return Subscription.find({ userId }).sort({ next_billing_date: 1 });
  }

  static async addSubscription(userId: string, data: Partial<ISubscription>): Promise<ISubscription> {
    return Subscription.create({
      name: data.name,
      amount: data.amount,
      category: data.category || 'General',
      billing_cycle: data.billing_cycle || 'monthly',
      status: data.status || 'active',
      userId, // Strictly associate with verified session user
      next_billing_date: data.next_billing_date ? new Date(data.next_billing_date) : new Date(),
    });
  }

  static async updateSubscription(
    userId: string,
    subscriptionId: string,
    data: Partial<ISubscription>
  ): Promise<ISubscription | null> {
    // Explicitly whitelist updateable properties to prevent mass assignment of userId or _id
    const allowed = ['name', 'amount', 'next_billing_date', 'category', 'billing_cycle', 'status'];
    const updatePayload: Record<string, any> = {};
    for (const key of allowed) {
      if ((data as any)[key] !== undefined) {
        updatePayload[key] = (data as any)[key];
      }
    }

    return Subscription.findOneAndUpdate(
      { _id: subscriptionId, userId }, // BOLA check: Must match document ID and user ID
      { $set: updatePayload },
      { new: true, runValidators: true }
    );
  }

  static async deleteSubscription(userId: string, subscriptionId: string): Promise<boolean> {
    const result = await Subscription.findOneAndDelete({ _id: subscriptionId, userId });
    return !!result;
  }
}
