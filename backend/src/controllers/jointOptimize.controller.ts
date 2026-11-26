import { Response } from 'express';
import { AuthRequest } from '../types';
import { AIService } from '../services/ai.service';
import { User } from '../models/User';

export class JointOptimizeController {
  static async optimize(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;

      if (!user.household_id) {
        res.status(400).json({
          error: 'Household sync required. Please configure your household ID in Wealth Profile.',
        });
        return;
      }

      const partner = await User.findOne({
        household_id: user.household_id,
        _id: { $ne: user._id },
      });

      if (!partner) {
        res.status(404).json({ error: 'No synchronized partner found in this household.' });
        return;
      }

      const optimization = await AIService.optimizeJointFinances(user, partner);
      res.status(200).json(optimization);
    } catch (error: any) {
      console.error('[JointOptimizeController] Error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate joint optimization' });
    }
  }
}
