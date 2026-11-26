export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  full_name?: string;
  tier: 'free' | 'premium';
  role?: string;
  assets?: number;
  debt?: number;
  emergency_fund?: number;
  monthly_income?: number;
  risk_profile?: 'conservative' | 'moderate' | 'aggressive';
  household_id?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionItem {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description?: string;
  payment_method?: string;
  date: string;
  is_recurring?: boolean;
  vendor?: string;
  receipt_image_url?: string;
  createdAt?: string;
}

export interface BudgetItem {
  id: string;
  category: string;
  limit_amount: number;
  period?: 'monthly' | 'yearly';
}

export interface SubscriptionItem {
  id: string;
  name: string;
  amount: number;
  category?: string;
  billing_cycle?: 'monthly' | 'yearly' | 'weekly';
  next_billing_date: string;
  status?: 'active' | 'cancelled' | 'paused';
}
