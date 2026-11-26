import { Transaction, ITransaction } from '../models/Transaction';

export class TransactionService {
  static async getTransactions(userId: string): Promise<ITransaction[]> {
    return Transaction.find({ userId }).sort({ date: -1, createdAt: -1 });
  }

  static async addTransaction(userId: string, data: Partial<ITransaction>): Promise<ITransaction> {
    const transactionDate = data.date 
      ? String(data.date) 
      : new Date().toISOString().split('T')[0];

    return Transaction.create({
      amount: data.amount,
      type: data.type,
      category: data.category,
      description: data.description || data.note || '',
      note: data.note || data.description || '',
      vendor: data.vendor || data.merchant || '',
      merchant: data.merchant || data.vendor || '',
      payment_method: data.payment_method || 'credit_card',
      is_recurring: Boolean(data.is_recurring),
      receipt_image_url: data.receipt_image_url || '',
      userId, // Strictly associate with verified session user
      date: transactionDate,
    });
  }

  static async updateTransaction(
    userId: string,
    transactionId: string,
    data: Partial<ITransaction>
  ): Promise<ITransaction | null> {
    // Explicitly whitelist updateable properties to prevent mass assignment of userId or _id
    const allowed = ['amount', 'type', 'category', 'date', 'description', 'note', 'vendor', 'merchant', 'payment_method', 'is_recurring'];
    const updatePayload: Record<string, any> = {};
    for (const key of allowed) {
      if ((data as any)[key] !== undefined) {
        updatePayload[key] = (data as any)[key];
      }
    }

    return Transaction.findOneAndUpdate(
      { _id: transactionId, userId }, // BOLA check: Must match both document ID and user ID
      { $set: updatePayload },
      { new: true, runValidators: true }
    );
  }

  static async deleteTransaction(userId: string, transactionId: string): Promise<boolean> {
    const result = await Transaction.findOneAndDelete({ _id: transactionId, userId });
    return !!result;
  }
}
