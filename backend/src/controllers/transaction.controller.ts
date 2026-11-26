import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../types';
import { TransactionService } from '../services/transaction.service';

export class TransactionController {
  static async getTransactions(req: AuthRequest, res: Response): Promise<void> {
    try {
      const transactions = await TransactionService.getTransactions(req.user!._id.toString());
      res.status(200).json(transactions);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch transactions' });
    }
  }

  static async addTransaction(req: AuthRequest, res: Response): Promise<void> {
    try {
      const transaction = await TransactionService.addTransaction(req.user!._id.toString(), req.body);
      res.status(201).json(transaction);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create transaction' });
    }
  }

  static async updateTransaction(req: AuthRequest, res: Response): Promise<void> {
    try {
      const transactionId = (req.params.id || req.query.id || req.body.id) as string;
      if (!transactionId || typeof transactionId !== 'string' || !mongoose.Types.ObjectId.isValid(transactionId)) {
        res.status(400).json({ error: 'Valid transaction ID is required' });
        return;
      }

      const updated = await TransactionService.updateTransaction(
        req.user!._id.toString(),
        transactionId,
        req.body
      );

      if (!updated) {
        res.status(404).json({ error: 'Transaction not found or not owned by user' });
        return;
      }

      res.status(200).json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update transaction' });
    }
  }

  static async deleteTransaction(req: AuthRequest, res: Response): Promise<void> {
    try {
      const transactionId = (req.params.id || req.query.id) as string;
      if (!transactionId || typeof transactionId !== 'string' || !mongoose.Types.ObjectId.isValid(transactionId)) {
        res.status(400).json({ error: 'Valid transaction ID is required' });
        return;
      }

      const deleted = await TransactionService.deleteTransaction(
        req.user!._id.toString(),
        transactionId
      );

      if (!deleted) {
        res.status(404).json({ error: 'Transaction not found or not owned by user' });
        return;
      }

      res.status(200).json({ success: true, message: 'Transaction deleted' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete transaction' });
    }
  }
}
