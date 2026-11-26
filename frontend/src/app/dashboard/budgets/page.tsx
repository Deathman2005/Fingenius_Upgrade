'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getBudgets, setBudget, getTransactions } from '@/lib/db';
import { Plus, AlertCircle, PieChart, Sparkles } from 'lucide-react';
import DashboardHeader from '@/components/DashboardHeader';

export default function BudgetsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [budgets, setBudgets] = useState<any[]>([]);
  const [currentSpend, setCurrentSpend] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);

  // Form State
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const bData = await getBudgets(user.uid);
      if (bData) setBudgets(bData);

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0,0,0,0);
      
      const tData = await getTransactions(user.uid);
      const filtered = tData.filter(t => t.type === 'expense' && new Date(t.date) >= startOfMonth);

      if (filtered) {
        const spend = filtered.reduce((acc: any, t) => {
          const cat = t.category.toLowerCase();
          acc[cat] = (acc[cat] || 0) + Number(t.amount);
          return acc;
        }, {});
        setCurrentSpend(spend);
      }
    } catch (error) {
      console.error('Error fetching budgets:', error);
    }
    setLoading(false);
  };

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await setBudget(user.uid, category.toLowerCase(), parseFloat(limit));
      setShowAdd(false);
      setCategory('');
      setLimit('');
      fetchData();
    } catch (error) {
      console.error('Error adding budget:', error);
    }
  };

  if (authLoading || (!user && !loading)) {
    return (
       <div className="flex w-full items-center justify-center min-h-[400px]">
          <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
       </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden font-sans relative w-full">
      <DashboardHeader 
        title="Budget Planner" 
        subtitle="Manage category limits and prevent overspending."
      />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2 sm:mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-800">Monthly Budgets</h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Track your spending pace throughout the calendar month.</p>
          </div>
          <button 
            onClick={() => setShowAdd(!showAdd)} 
            className="w-full sm:w-auto bg-indigo-600 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-bold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 min-h-[44px] text-sm shrink-0"
          >
            <Plus className="w-4 h-4"/> 
            <span>{showAdd ? 'Close Form' : 'New Budget'}</span>
          </button>
        </div>

        {showAdd && (
          <form onSubmit={handleAddBudget} className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-4 flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch md:items-end mb-6 text-slate-900 font-sans relative">
            <div className="flex-1 w-full">
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">Category</label>
              <input 
                required 
                type="text" 
                value={category} 
                onChange={e => setCategory(e.target.value)} 
                placeholder="e.g. Food, Groceries, Travel" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-base sm:text-sm min-h-[44px]" 
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">Monthly Limit (₹)</label>
              <input 
                required 
                type="number" 
                value={limit} 
                onChange={e => setLimit(e.target.value)} 
                placeholder="e.g. 5000" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-base sm:text-sm min-h-[44px]" 
              />
            </div>
            <div className="w-full md:w-auto">
              <button 
                type="submit" 
                className="w-full md:w-auto px-6 py-2.5 sm:py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition min-h-[44px] text-sm shadow-md shadow-indigo-600/20 active:scale-95"
              >
                Save Budget
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {budgets.map(b => {
            const spend = currentSpend[b.category.toLowerCase()] || 0;
            const limit = Number(b.limit_amount);
            const percentage = Math.min(100, Math.round((spend / limit) * 100));
            
            let color = "bg-emerald-500";
            if (percentage >= 80 && percentage < 100) color = "bg-amber-400";
            if (percentage >= 100) color = "bg-red-500";

            return (
              <div key={b.id} className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center mb-3">
                  <div className="font-bold text-base sm:text-lg capitalize text-slate-900 truncate pr-2">{b.category}</div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-slate-900 text-sm sm:text-base">₹{spend.toLocaleString()}</span>
                    <span className="text-slate-400 text-xs sm:text-sm"> / ₹{limit.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="w-full bg-slate-100 rounded-full h-2.5 sm:h-3 mb-2 overflow-hidden">
                  <div className={`${color} h-2.5 sm:h-3 rounded-full transition-all duration-700`} style={{ width: `${percentage}%` }}></div>
                </div>
                
                <div className="flex justify-between items-center text-xs sm:text-sm pt-1">
                  <span className="text-slate-500 font-medium">{percentage}% used</span>
                  {percentage >= 100 ? (
                    <span className="text-red-500 font-semibold flex items-center gap-1 text-[11px] sm:text-xs">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0"/> Over by ₹{(spend - limit).toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px] sm:text-xs font-medium">₹{(limit - spend).toLocaleString()} left</span>
                  )}
                </div>
              </div>
            );
          })}
          {budgets.length === 0 && !loading && (
            <div className="col-span-1 sm:col-span-2 text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 px-4">
              <PieChart className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="font-medium text-slate-600">You haven't set any budgets yet.</p>
              <p className="text-xs text-slate-400 mt-1">Click "New Budget" above to create spending limits for your categories.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
