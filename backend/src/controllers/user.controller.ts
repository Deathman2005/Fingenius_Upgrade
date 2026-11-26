import { Response } from 'express';
import { AuthRequest } from '../types';
import { UserService } from '../services/user.service';

export class UserController {
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await UserService.getProfile(req.user!._id.toString());
      if (!user) {
        res.status(404).json({ error: 'User profile not found' });
        return;
      }
      res.status(200).json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch user profile' });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const updatedUser = await UserService.updateProfile(req.user!._id.toString(), req.body);
      if (!updatedUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      res.status(200).json(updatedUser);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update user profile' });
    }
  }

  static async getPartner(req: AuthRequest, res: Response): Promise<void> {
    try {
      const householdId = req.user?.household_id;
      if (!householdId) {
        res.status(200).json(null);
        return;
      }

      const partner = await UserService.getPartner(householdId, req.user!._id.toString());
      res.status(200).json(partner);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch partner' });
    }
  }
}
