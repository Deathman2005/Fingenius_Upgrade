'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchApi } from '@/lib/api';

export interface AuthUser {
  id: string;
  uid: string; // compatibility alias for id
  username: string;
  email?: string;
  displayName?: string;
  full_name?: string;
  tier: 'free' | 'premium';
  role?: string;
  assets?: number;
  debt?: number;
  emergency_fund?: number;
  monthly_income?: number;
  risk_profile?: string;
  household_id?: string;
}

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  tier: string;
  refreshTier: () => Promise<string>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  tier: 'free',
  refreshTier: async () => 'free',
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [tier, setTier] = useState<string>('free');

  const checkAuth = useCallback(async (): Promise<string> => {
    try {
      const res = await fetchApi('/api/auth/me', {
        method: 'GET',
        cache: 'no-store',
      });

      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          const authUser: AuthUser = {
            ...data.user,
            uid: data.user.id || data.user._id,
            displayName: data.user.full_name || data.user.username,
          };
          setUser(authUser);
          const currentTier = data.tier || authUser.tier || 'free';
          setTier(currentTier);
          return currentTier;
        }
      }
      setUser(null);
      setTier('free');
      return 'free';
    } catch (err) {
      console.error('Check auth error:', err);
      setUser(null);
      setTier('free');
      return 'free';
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshTier = async (): Promise<string> => {
    return checkAuth();
  };

  const logout = async (): Promise<void> => {
    try {
      await fetchApi('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('fingenius_token');
      }
      setUser(null);
      setTier('free');
      window.location.href = '/login';
    }
  };

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ user, loading, tier, refreshTier, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
