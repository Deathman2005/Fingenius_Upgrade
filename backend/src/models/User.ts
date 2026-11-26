import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  full_name?: string;
  passwordHash: string;
  tier: 'free' | 'premium';
  premiumExpiresAt?: Date | null;
  tokenVersion: number;
  role: 'user' | 'admin';
  assets: number;
  debt: number;
  emergency_fund: number;
  monthly_income: number;
  risk_profile: 'conservative' | 'moderate' | 'aggressive';
  household_id: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-z0-9_-]+$/, 'Username can only contain alphanumeric characters, underscores, and dashes'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
    },
    full_name: {
      type: String,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Never return passwordHash by default
    },
    tier: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free',
      index: true,
    },
    premiumExpiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    assets: {
      type: Number,
      default: 0,
      min: 0,
    },
    debt: {
      type: Number,
      default: 0,
      min: 0,
    },
    emergency_fund: {
      type: Number,
      default: 0,
      min: 0,
    },
    monthly_income: {
      type: Number,
      default: 0,
      min: 0,
    },
    risk_profile: {
      type: String,
      enum: ['conservative', 'moderate', 'aggressive'],
      default: 'moderate',
    },
    household_id: {
      type: String,
      index: true,
      default: () => crypto.randomUUID(),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: any) {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

// Compound index for household partner lookup
UserSchema.index({ household_id: 1, _id: 1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
