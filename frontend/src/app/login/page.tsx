'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { fetchApi } from '@/lib/api';
import { Lock, Loader2, TrendingUp, BrainCircuit, User } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const { refreshTier } = useAuth();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';

    try {
      const res = await fetchApi(endpoint, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || (isLogin ? 'Login failed' : 'Registration failed'));
      }

      if (typeof window !== 'undefined' && data.token) {
        localStorage.setItem('fingenius_token', data.token);
      }

      await refreshTier();
      router.push('/dashboard?auth=success');
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] bg-slate-50 relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute top-[60%] left-[80%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      {/* Left side: branding/hero illustration */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center px-12 xl:px-16 bg-gradient-to-br from-indigo-900 to-indigo-950 text-white relative">
        <div className="relative z-10 max-w-lg mx-auto text-left">
          <div className="w-14 h-14 rounded-2xl mb-8 overflow-hidden flex items-center justify-center border border-white/20">
            <img src="/logo.png" alt="FinGenius Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
            Meet your personal<br />AI wealth mentor.
          </h1>
          <p className="text-base lg:text-lg text-indigo-200/80 mb-10 leading-relaxed">
            FinGenius analyzes your spending, spots opportunities, and guides you to financial freedom—automatically.
          </p>
          
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-300 shrink-0">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">Smart AI Insights</h3>
                <p className="text-xs text-indigo-200/70">Automated nudges & recommendations</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-300 shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">FIRE Planning</h3>
                <p className="text-xs text-indigo-200/70">Step-by-step roadmap to retire early</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12 relative z-10 min-h-[100dvh]">
        <div className="w-full max-w-sm sm:max-w-md bg-white sm:bg-transparent p-6 sm:p-0 rounded-2xl sm:rounded-none border border-slate-200 sm:border-0 shadow-xl sm:shadow-none">
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-12 h-12 rounded-xl mx-auto mb-4 overflow-hidden flex items-center justify-center border border-slate-200 lg:hidden">
              <img src="/logo.png" alt="FinGenius Logo" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
              {isLogin ? 'Enter your details to access your dashboard' : 'Join FinGenius and master your money'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5" htmlFor="username">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
                </div>
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors min-h-[44px]"
                  placeholder="Enter your username"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700" htmlFor="password">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors min-h-[44px]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-xs sm:text-sm rounded-xl border border-red-100 flex items-start gap-2">
                <span className="shrink-0 leading-5">⚠</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/20 text-sm sm:text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed transition-all min-h-[48px]"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isLogin ? (
                'Sign In'
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs sm:text-sm text-slate-600">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="font-bold text-indigo-600 hover:text-indigo-500 transition-colors focus:outline-none p-1"
            >
              {isLogin ? 'Create one now' : 'Sign in instead'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
