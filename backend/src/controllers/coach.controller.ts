import { Response } from 'express';
import { AuthRequest } from '../types';
import { AIService } from '../services/ai.service';

export class CoachController {
  static async getAdvice(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { transactions, event } = req.body;

      if (transactions !== undefined && !Array.isArray(transactions)) {
        res.status(400).json({ error: 'Transactions parameter must be an array' });
        return;
      }

      if (event !== undefined && (typeof event !== 'string' || event.length > 50)) {
        res.status(400).json({ error: 'Event parameter must be a string with maximum length of 50 characters' });
        return;
      }

      const advice = await AIService.generateCoachAdvice(req.user!, transactions || [], event);
      res.status(200).json({ advice });
    } catch (error: any) {
      console.error('[CoachController] Error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate coaching advice' });
    }
  }
}
