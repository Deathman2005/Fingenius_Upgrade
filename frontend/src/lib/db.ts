/**
 * Database Service Layer (Frontend HTTP Client Interface)
 * 
 * Communicates with the Express & MongoDB backend via centralized fetchApi.
 * Maintains complete backward compatibility with all existing component call signatures.
 */

import { fetchApi } from './api';

export const COLLECTIONS = {
  USERS: 'users',
  TRANSACTIONS: 'transactions',
  BUDGETS: 'budgets',
  SUBSCRIPTIONS: 'subscriptions',
};

// User Profile
export const getProfile = async (_userId?: string): Promise<any | null> => {
  try {
    const res = await fetchApi('/api/profile', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      if (res.status === 401) return null;
      throw new Error('Failed to fetch profile');
    }
    return await res.json();
  } catch (error) {
    console.error('getProfile error:', error);
    return null;
  }
};

export const updateProfile = async (_userId: string, data: any): Promise<any> => {
  const res = await fetchApi('/api/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update profile');
  }
  return await res.json();
};

export const getPartner = async (_householdId?: string, _currentUserId?: string): Promise<any | null> => {
  try {
    const res = await fetchApi('/api/partner', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('getPartner error:', error);
    return null;
  }
};

// Transactions
export const getTransactions = async (_userId?: string): Promise<any[]> => {
  try {
    const res = await fetchApi('/api/transactions', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error('getTransactions error:', error);
    return [];
  }
};

export const addTransaction = async (_userId: string, data: any): Promise<any> => {
  const res = await fetchApi('/api/transactions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to add transaction');
  }
  return await res.json();
};

export const updateTransaction = async (_userId: string, transactionId: string, data: any): Promise<any> => {
  const res = await fetchApi(`/api/transactions/${transactionId}`, {
    method: 'PUT',
    body: JSON.stringify({ id: transactionId, ...data }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update transaction');
  }
  return await res.json();
};

export const deleteTransaction = async (_userId: string, transactionId: string): Promise<void> => {
  const res = await fetchApi(`/api/transactions/${transactionId}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete transaction');
  }
};

// Budgets
export const getBudgets = async (_userId?: string): Promise<any[]> => {
  try {
    const res = await fetchApi('/api/budgets', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error('getBudgets error:', error);
    return [];
  }
};

export const getBudgetByCategory = async (_userId: string, category: string): Promise<any | null> => {
  try {
    const res = await fetchApi(`/api/budgets?category=${encodeURIComponent(category)}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('getBudgetByCategory error:', error);
    return null;
  }
};

export const setBudget = async (_userId: string, category: string, amount: number): Promise<any> => {
  const res = await fetchApi('/api/budgets', {
    method: 'POST',
    body: JSON.stringify({ category, limit_amount: amount }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to save budget');
  }
  return await res.json();
};

// Subscriptions
export const getSubscriptions = async (_userId?: string): Promise<any[]> => {
  try {
    const res = await fetchApi('/api/subscriptions', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error('getSubscriptions error:', error);
    return [];
  }
};

// AI Advice
export const getAIAdvice = async (_userId?: string): Promise<any[]> => {
  try {
    const res = await fetchApi('/api/ai-advice', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error('getAIAdvice error:', error);
    return [];
  }
};

export const addAIAdvice = async (_userId: string, data: any): Promise<any> => {
  const res = await fetchApi('/api/ai-advice', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to save advice');
  }
  return await res.json();
};
