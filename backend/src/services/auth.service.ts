import { User, IUser } from '../models/User';
import { hashPassword, verifyPassword, createSessionToken } from '../utils/token';

export class AuthService {
  static async signup(userData: {
    username: string;
    password: string;
    email?: string;
    full_name?: string;
  }): Promise<{ user: IUser; token: string }> {
    const existing = await User.findOne({ username: userData.username });
    if (existing) {
      throw new Error('Username already taken. Please choose another.');
    }

    const passwordHash = await hashPassword(userData.password);

    const user = await User.create({
      username: userData.username,
      passwordHash,
      email: userData.email || '',
      full_name: userData.full_name || '',
      tier: 'free',
      premiumExpiresAt: null,
      tokenVersion: 0,
      role: 'user',
      assets: 0,
      debt: 0,
      emergency_fund: 0,
      monthly_income: 0,
      risk_profile: 'moderate',
    });

    const token = await createSessionToken({
      userId: user._id.toString(),
      username: user.username,
      tier: user.tier,
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    });

    return { user, token };
  }

  static async login(credentials: {
    username: string;
    password: string;
  }): Promise<{ user: IUser; token: string }> {
    const user = await User.findOne({ username: credentials.username }).select('+passwordHash');
    if (!user) {
      throw new Error('Invalid username or password');
    }

    const isValid = await verifyPassword(credentials.password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid username or password');
    }

    const token = await createSessionToken({
      userId: user._id.toString(),
      username: user.username,
      tier: user.tier,
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    });

    return { user, token };
  }

  static async getMe(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  }
}
