'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { getTransactions, getProfile } from '@/lib/db';
import { Activity, Plus, Sparkles, TrendingDown, TrendingUp , HeartPulse, ShieldCheck, Zap, Target, Scale } from 'lucide-react';
import TransactionModal from '@/components/TransactionModal';
import DashboardCharts from '@/components/DashboardCharts';
import TransactionList from '@/components/TransactionList';
import ReceiptScanner from '@/components/ReceiptScanner';
import HealthScoreWizard from '@/components/HealthScoreWizard';
import DashboardHeader from '@/components/DashboardHeader';

function DashboardContent() {
  const { user, loading: authLoading } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scanData, setScanData] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [showWizard, setShowWizard] = useState(false);
  const [calculatingHealth, setCalculatingHealth] = useState(false);

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const fetchTransactions = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const data = await getTransactions(user.uid);
      setTransactions(data || []);
      
      setCalculatingHealth(true);
      setTimeout(() => setCalculatingHealth(false), 800);

      const pData = await getProfile(user.uid);
      if (pData) setProfile(pData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }

    setLoading(false);
  };

  if (authLoading || (!user && !loading)) {
    return (
      <div className="flex w-full items-center justify-center min-h-[400px]">
        <div className="animate-pulse w-12 h-12 bg-primary/20 rounded-full" />
      </div>
    );
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const currentMonthTransactions = transactions.filter(t => new Date(t.date) >= startOfMonth);
  const totalIncome = currentMonthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = currentMonthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
  
  let healthScore: number | string = 'N/A';
  let dimensions = [
    { name: 'Emergency', score: 0, icon: ShieldCheck, color: 'text-red-500' },
    { name: 'Insurance', score: 0, icon: HeartPulse, color: 'text-indigo-500' },
    { name: 'Investments', score: 0, icon: TrendingUp, color: 'text-emerald-500' },
    { name: 'Debt Health', score: 0, icon: Scale, color: 'text-foreground' },
    { name: 'Tax Efficiency', score: 0, icon: Zap, color: 'text-purple-500' },
    { name: 'Retirement', score: 0, icon: Target, color: 'text-orange-500' },
  ];

  if (totalIncome > 0 || profile) {
     const monthlySavings = Math.max(0, totalIncome - totalExpense);
     const savingsRate = totalIncome > 0 ? (monthlySavings / totalIncome) * 100 : 0;
     const savingsScore = Math.min(25, (savingsRate / 50) * 25);
     
     const ninetyDaysAgo = new Date();
     ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
     const expensesLast90Days = transactions
       .filter(t => t.type === 'expense' && new Date(t.date) >= ninetyDaysAgo)
       .reduce((sum, t) => sum + Number(t.amount), 0);
     const monthlyAvg = Math.max(1, expensesLast90Days / 3);

     const emergencyMonths = (profile?.emergency_fund || 0) / monthlyAvg;
     const emergencyScore = Math.min(15, (emergencyMonths / 6) * 15);
     
     const insuranceScore = profile?.assets > 0 ? 15 : 5; 
     const investmentScore = profile?.risk_profile === 'aggressive' || profile?.risk_profile === 'moderate' ? 15 : 8;

     let debtScore = 15;
     if (profile?.assets && profile.assets > 0) {
        const debtRatio = profile.debt / profile.assets;
        debtScore = Math.max(0, 15 - (debtRatio * 15));
     } else if (profile?.debt > 0) {
        debtScore = 0;
     }

     const taxScore = 8;
     const retirementScore = 7;

     dimensions = [
       { name: 'Savings Rate', score: Math.round(savingsScore), icon: TrendingUp, color: 'text-emerald-500' },
       { name: 'Emergency', score: Math.round(emergencyScore), icon: ShieldCheck, color: 'text-red-500' },
       { name: 'Investments', score: investmentScore, icon: Zap, color: 'text-purple-500' },
       { name: 'Debt Health', score: Math.round(debtScore), icon: Scale, color: 'text-slate-500' },
       { name: 'Insurance', score: insuranceScore, icon: HeartPulse, color: 'text-indigo-500' },
       { name: 'Retirement', score: retirementScore, icon: Target, color: 'text-orange-500' },
     ];

     healthScore = dimensions.reduce((sum, d) => sum + d.score, 0);
  }

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden font-sans relative w-full">
      <DashboardHeader title="Overview" />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 relative w-full">
        {/* Hero Banner with #362DAA */}
        <div className="bg-[#362DAA] rounded-2xl p-5 sm:p-7 md:p-10 lg:p-12 text-white shadow-xl shadow-[#362DAA]/20 relative overflow-hidden flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 md:gap-10 group min-h-[190px] sm:min-h-[220px]">
          <div className="relative z-10 flex-1 min-w-0 text-center md:text-left">
            <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-2 md:mb-3 tracking-tight break-words">
              Welcome back, {user?.displayName || user?.email?.split('@')[0]}!
            </h2>
            <p className="text-indigo-100/90 max-w-xl text-xs sm:text-sm md:text-base lg:text-lg font-medium leading-relaxed mx-auto md:mx-0">
              Your AI mentor is ready. Track expenses, analyze your spending, and reach financial freedom.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 md:gap-6 relative z-10 w-full md:w-auto shrink-0 mt-2 md:mt-0 items-stretch sm:items-center">
            <ReceiptScanner onScanComplete={(data: any) => {
               setScanData(data);
               setIsModalOpen(true);
            }} />
            <button 
              onClick={() => { setScanData(null); setIsModalOpen(true); }} 
              className="w-full sm:w-auto inline-flex relative z-10 bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 px-5 sm:px-6 py-3 rounded-xl font-bold transition-all shadow-sm justify-center items-center gap-2 group whitespace-nowrap min-h-[44px] text-sm sm:text-base active:scale-95"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform shrink-0" />
              <span>Add Manual</span>
            </button>
          </div>
        </div>

        {showWizard && (
           <HealthScoreWizard 
              userId={user?.uid || ''} 
              onClose={() => setShowWizard(false)} 
              onComplete={() => {
                 setShowWizard(false);
                 fetchTransactions(); 
              }} 
           />
        )}

        {/* 3 Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 md:gap-6">
          <div className="bg-card rounded-2xl p-4 sm:p-6 md:p-7 border border-border shadow-sm flex flex-col justify-between min-h-[9rem] sm:min-h-[10.5rem] hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-wider">
              <span>Monthly Expenses</span>
              <div className="p-2 sm:p-2.5 bg-red-500/10 text-red-500 rounded-xl"><TrendingDown className="w-4 h-4 sm:w-5 sm:h-5" /></div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground tracking-tight truncate">₹{totalExpense.toLocaleString()}</div>
              <div className="text-xs sm:text-sm font-medium text-muted-foreground mt-1">Spent this month</div>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl p-4 sm:p-6 md:p-7 border border-border shadow-sm flex flex-col justify-between min-h-[9rem] sm:min-h-[10.5rem] hover:shadow-md transition-shadow">
             <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-wider">
              <span>Monthly Income</span>
              <div className="p-2 sm:p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl"><TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" /></div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground tracking-tight truncate">₹{totalIncome.toLocaleString()}</div>
              <div className="text-xs sm:text-sm font-medium text-muted-foreground mt-1">Earned this month</div>
            </div>
          </div>

          <div className={`col-span-1 sm:col-span-2 lg:col-span-1 bg-card rounded-2xl p-4 sm:p-6 md:p-7 border border-border shadow-sm flex flex-col justify-between min-h-[9rem] sm:min-h-[10.5rem] relative overflow-hidden group hover:shadow-md transition-all cursor-pointer ${calculatingHealth ? 'opacity-70 scale-[0.99]' : ''}`} onClick={() => setShowWizard(true)}>
            <div className="absolute top-0 left-0 w-1.5 bg-gradient-to-b from-purple-500 to-indigo-500 h-full"></div>
            <div className="flex items-center justify-between">
              <div className="text-xs sm:text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">AI Health Score</div>
              <div className={`bg-purple-500/10 text-purple-500 p-2 sm:p-2.5 rounded-xl ${calculatingHealth ? 'animate-spin' : 'group-hover:animate-bounce'} transition-all`}>
                {calculatingHealth ? <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-purple-500" /> : <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />}
              </div>
            </div>
            <div className="mt-3">
              {calculatingHealth ? (
                 <div className="text-xs sm:text-sm font-bold text-purple-500 flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    Analyzing data...
                 </div>
              ) : (
                 <div className="flex flex-col">
                    <div className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground tracking-tight">
                      {healthScore} <span className="text-sm sm:text-base text-muted-foreground font-bold">{healthScore !== 'N/A' && '/ 100'}</span>
                    </div>
                    <div className="text-[11px] sm:text-xs text-muted-foreground font-medium mt-1">Tap to re-calculate score</div>
                 </div>
              )}
            </div>
          </div>
        </div>

        <DashboardCharts transactions={transactions} />

        {/* Transactions Table/Card Section */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm flex flex-col">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-6">
              <h3 className="font-black text-lg sm:text-xl md:text-2xl text-foreground tracking-tight">Recent Transactions</h3>
              <span className="text-xs text-muted-foreground font-medium">Showing latest recorded activity</span>
           </div>
           <div className="w-full">
              <TransactionList 
                transactions={transactions} 
                onRefresh={fetchTransactions}
                onEdit={(t) => { setScanData(t); setIsModalOpen(true); }}
              />
           </div>
        </div>
      </div>
      <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchTransactions} initialData={scanData} />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardContent />
    </Suspense>
  );
}
