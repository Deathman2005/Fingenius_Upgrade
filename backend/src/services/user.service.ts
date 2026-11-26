import { User, IUser } from '../models/User';

export class UserService {
  static async getProfile(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  }

  static async updateProfile(userId: string, updateData: Partial<IUser>): Promise<IUser | null> {
    // Whitelist editable fields to prevent privilege/tier escalation
    const allowedFields = [
      'full_name',
      'email',
      'monthly_income',
      'assets',
      'debt',
      'emergency_fund',
      'risk_profile',
      'household_id',
    ];

    const sanitizedUpdates: Record<string, any> = {};
    for (const key of allowedFields) {
      if ((updateData as any)[key] !== undefined) {
        const val = (updateData as any)[key];
        // Enforce numeric bounds on financial balances
        if (['monthly_income', 'assets', 'debt', 'emergency_fund'].includes(key)) {
          if (typeof val !== 'number' || isNaN(val) || val < 0) {
            throw new Error(`${key} must be a valid non-negative number`);
          }
          sanitizedUpdates[key] = Math.min(val, 1000000000);
        } else if (key === 'risk_profile') {
          if (['conservative', 'moderate', 'aggressive'].includes(val)) {
            sanitizedUpdates[key] = val;
          }
        } else if (key === 'email') {
          if (typeof val === 'string' && val.trim()) {
            sanitizedUpdates[key] = val.trim().toLowerCase();
          }
        } else if (key === 'household_id') {
          if (typeof val === 'string' && val.trim()) {
            sanitizedUpdates[key] = val.trim().slice(0, 100);
          }
        } else if (key === 'full_name') {
          if (typeof val === 'string') {
            sanitizedUpdates[key] = val.trim().slice(0, 100);
          }
        }
      }
    }

    return User.findByIdAndUpdate(userId, { $set: sanitizedUpdates }, { new: true, runValidators: true });
  }

  static async getPartner(householdId: string, currentUserId: string): Promise<IUser | null> {
    if (!householdId) return null;

    // Apply strict field projection to prevent leaking partner security metadata (tokenVersion, etc.)
    return User.findOne({
      household_id: householdId,
      _id: { $ne: currentUserId },
    }).select('full_name username email monthly_income assets debt risk_profile');
  }
}
