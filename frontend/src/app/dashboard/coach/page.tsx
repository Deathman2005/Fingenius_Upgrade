'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getTransactions, addAIAdvice } from '@/lib/db';
import { fetchApi } from '@/lib/api';
import { Sparkles, Activity, BrainCircuit, Loader2, Lock, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardHeader from '@/components/DashboardHeader';

export default function CoachPage() {
  const { user, loading: authLoading, tier } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<any[]>([]);
  const [advice, setAdvice] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (user) fetchTransactions();
  }, [user]);

  const fetchTransactions = async () => {
    if (!user) return;
    try {
      const data = await getTransactions(user.uid);
      if (data) {
        setTransactions(data.slice(0, 20));
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const generateAdvice = async (event?: string) => {
    if (transactions.length === 0 && !event) {
      alert("Add some transactions first so I can analyze your spending!");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetchApi('/api/coach', {
        method: 'POST',
        body: JSON.stringify({ 
          transactions: transactions.map(t => ({ amount: t.amount, category: t.category, date: t.date, type: t.type })),
          user_name: user?.email?.split('@')[0],
          userId: user?.uid,
          event
        }),
      });
      
      const data = await response.json();
      if (data.advice) {
        setAdvice(data.advice);
        if (user) {
          await addAIAdvice(user.uid, {
            type: event || 'insight',
            content: data.advice,
            response: data.advice,
          });
        }
      } else {
        toast.error("Could not generate advice: " + data.error);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to connect to the AI Coach.");
    }
    setIsGenerating(false);
  };

  if (authLoading || !user) {
    return (
       <div className="flex w-full items-center justify-center min-h-[400px]">
          <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
       </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden font-sans relative w-full">
      <DashboardHeader 
        title="AI Savings Coach" 
        subtitle="Real-time financial intelligence powered by Groq LLM."
      />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-4xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 relative w-full">
        {tier !== 'premium' && (
           <div className="absolute inset-x-0 top-0 z-50 rounded-2xl sm:rounded-3xl backdrop-blur-md bg-white/70 flex flex-col items-center justify-center border border-slate-200 m-2 sm:m-4 md:m-8 p-4 sm:p-8 shadow-2xl overflow-hidden min-h-[380px] sm:min-h-[460px]">
              <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl flex flex-col items-center text-center max-w-sm sm:max-w-md w-full border border-slate-100">
                 <div className="w-12 h-12 sm:w-16 sm:h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 sm:mb-6 shrink-0">
                    <Lock className="w-6 h-6 sm:w-8 sm:h-8" />
                 </div>
                 <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Premium AI Coach</h2>
                 <p className="text-slate-500 mb-6 font-medium text-xs sm:text-sm leading-relaxed">
                   The AI Savings Coach calculates advanced spending optimizations based on your behavior. Upgrade to unlock this mentor.
                 </p>
                 <button 
                  onClick={() => router.push('/dashboard/billing')} 
                  className="bg-indigo-600 text-white px-6 sm:px-8 py-3.5 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all w-full shadow-lg shadow-indigo-600/30 min-h-[44px] text-sm sm:text-base"
                 >
                   Unlock Premium
                 </button>
              </div>
           </div>
        )}

        <div className={`bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm text-center relative overflow-hidden ${tier !== 'premium' ? 'opacity-30 pointer-events-none blur-sm select-none' : ''}`}>
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
           <div className="absolute top-0 left-0 w-64 h-64 bg-purple-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
           
           <div className="relative z-10 flex flex-col items-center">
              <div 
                className="w-16 h-16 sm:w-20 sm:h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-inner cursor-pointer active:scale-95 transition-transform" 
                onClick={() => generateAdvice()}
              >
                 {isGenerating ? <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 animate-spin" /> : <BrainCircuit className="w-8 h-8 sm:w-10 sm:h-10" />}
              </div>
               <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Tap the brain to get personalized insights</h2>
               <p className="text-slate-500 mb-6 max-w-md text-xs sm:text-sm leading-relaxed">
                 Our AI analyzes your recent transactions and suggests exactly where you can cut back or optimize to grow your wealth.
               </p>
               
               <div className="flex flex-col items-center gap-4 sm:gap-6 w-full">
                  <div className="flex flex-wrap justify-center gap-2 sm:gap-3 w-full">
                     {[
                        { id: 'bonus', label: 'Bonus Received', icon: <IndianRupee className="w-3 h-3"/>, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                        { id: 'marriage', label: 'Wedding Planning', icon: <Sparkles className="w-3 h-3"/>, color: 'text-rose-600 bg-rose-50 border-rose-100' },
                        { id: 'baby', label: 'New Child', icon: <Activity className="w-3 h-3"/>, color: 'text-blue-600 bg-blue-50 border-blue-100' },
                        { id: 'inheritance', label: 'Inheritance', icon: <BrainCircuit className="w-3 h-3"/>, color: 'text-purple-600 bg-purple-50 border-purple-100' },
                     ].map(event => (
                        <button 
                           key={event.id}
                           type="button"
                           onClick={() => generateAdvice(event.id)}
                           disabled={isGenerating}
                           className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${event.color} disabled:opacity-50 min-h-[36px]`}
                        >
                           {event.icon}
                           <span>{event.label}</span>
                        </button>
                     ))}
                  </div>

                  <button 
                    onClick={() => generateAdvice()} 
                    disabled={isGenerating}
                    className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl font-black shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group text-base sm:text-lg min-h-[44px] active:scale-95"
                  >
                    <Sparkles className={`w-5 h-5 ${isGenerating ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}`}/> 
                    <span>{isGenerating ? 'Analyzing...' : 'Generate AI Advice'}</span>
                  </button>

                  {transactions.length === 0 && (
                     <p className="text-amber-600 font-bold text-xs sm:text-sm bg-amber-50 px-4 py-2 rounded-xl border border-amber-100 flex items-center gap-2">
                        ⚠️ Add transactions in the Dashboard first to get AI insights!
                     </p>
                  )}
               </div>
           </div>
        </div>

        {advice && (
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm animate-in slide-in-from-bottom-4 duration-300">
            <h3 className="font-bold text-base sm:text-lg text-slate-800 mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" /> Coach Recommendation
            </h3>
            <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-100">
              {advice}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
