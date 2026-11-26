'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getTransactions, updateTransaction } from '@/lib/db';
import { Activity, HandCoins, CalendarClock, Bot, Plus } from 'lucide-react';
import DashboardHeader from '@/components/DashboardHeader';

export default function SubscriptionsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [detectedSubs, setDetectedSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchSubscriptions();
  }, [user]);

  const fetchSubscriptions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const allTransactions = await getTransactions(user.uid);
      
      const activeSubs = allTransactions
        .filter(t => t.is_recurring === true)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
      const allExpenses = allTransactions.filter(t => t.type === 'expense');

      setSubscriptions(activeSubs);

      if (allExpenses && activeSubs) {
         const flaggedIds = new Set(activeSubs.map((s: any) => s.id));
         const uncheckedExpenses = allExpenses.filter((e: any) => !flaggedIds.has(e.id));

         const groups: any = {};
         uncheckedExpenses.forEach((t: any) => {
            const key = `${t.category?.toLowerCase()}-${t.amount}`;
            if (!groups[key]) groups[key] = [];
            groups[key].push(t);
         });

         const detected: any[] = [];
         Object.values(groups).forEach((group: any) => {
            if (group.length >= 2) {
               group.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
               const latest = group[0];
               const previous = group[1];
               
               const daysDiff = Math.abs(new Date(latest.date).getTime() - new Date(previous.date).getTime()) / (1000 * 60 * 60 * 24);
               
               if (daysDiff >= 20 && daysDiff <= 40) {
                   const nextDate = new Date(latest.date);
                   nextDate.setDate(nextDate.getDate() + 30);
                   
                   detected.push({
                      ...latest,
                      occurrence_count: group.length,
                      next_payment_predicted: nextDate.toISOString().split('T')[0]
                   });
               }
            }
         });
         setDetectedSubs(detected);
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
    
    setLoading(false);
  };

  const handleConfirmDetection = async (sub: any) => {
     if (!user) return;
     await updateTransaction(user.uid, sub.id, { is_recurring: true });
     fetchSubscriptions();
  };

  if (authLoading || (!user && !loading)) {
    return (
       <div className="flex w-full items-center justify-center min-h-[400px]">
          <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
       </div>
    );
  }

  const uniqueSubs = new Set(subscriptions.map(s => s.category.toLowerCase()));
  const totalMonthlyStated = subscriptions.reduce((sum, s) => sum + Number(s.amount), 0);

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden font-sans relative w-full">
      <DashboardHeader 
        title="Smart Subscriptions" 
        subtitle="Detect recurring bills and audit ongoing subscriptions."
      />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 relative w-full">
        {/* Top 2 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
             <div className="min-w-0 pr-2">
                <div className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Active Subscriptions</div>
                <div className="text-2xl sm:text-4xl font-extrabold text-slate-900">{uniqueSubs.size}</div>
             </div>
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
               <Activity className="w-6 h-6 sm:w-8 sm:h-8" />
             </div>
          </div>
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
             <div className="min-w-0 pr-2">
                <div className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Fixed Outflow</div>
                <div className="text-2xl sm:text-4xl font-extrabold text-slate-900 truncate">₹{totalMonthlyStated.toLocaleString()}</div>
             </div>
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center shrink-0">
               <HandCoins className="w-6 h-6 sm:w-8 sm:h-8" />
             </div>
          </div>
        </div>

        {/* AI Detection Banner */}
        {detectedSubs.length > 0 && (
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 border border-indigo-400 p-4 sm:p-6 rounded-2xl sm:rounded-3xl flex flex-col md:flex-row gap-4 sm:gap-6 shadow-xl animate-in slide-in-from-bottom-4 text-white">
            <div className="bg-white/20 p-3 sm:p-4 rounded-2xl self-start shrink-0">
              <Bot className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div className="w-full min-w-0">
               <h3 className="font-extrabold text-lg sm:text-xl mb-1.5 flex items-center gap-2">
                 AI Auto-Detection
               </h3>
               <p className="text-indigo-100 text-xs sm:text-sm mb-4 leading-relaxed">
                 FinGenius found {detectedSubs.length} recurring charges you haven't tracked as subscriptions yet. Confirm below to track them.
               </p>
               
               <div className="space-y-2.5">
                  {detectedSubs.map((sub, i) => (
                     <div key={'d'+i} className="bg-indigo-900/50 border border-indigo-400/40 p-3 sm:p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                           <div className="font-bold flex items-center gap-2 flex-wrap text-sm sm:text-base">
                              <span className="capitalize truncate">{sub.category}</span>
                              <span className="bg-indigo-400/90 text-white px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-bold">
                                Seen {sub.occurrence_count}x
                              </span>
                           </div>
                           <div className="text-indigo-200 text-xs mt-0.5">
                             Next predicted charge: {new Date(sub.next_payment_predicted).toLocaleDateString()}
                           </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                           <div className="font-bold text-base sm:text-lg">₹{Number(sub.amount).toLocaleString()}</div>
                           <button 
                             onClick={() => handleConfirmDetection(sub)} 
                             className="bg-white text-indigo-600 px-3 py-2 rounded-xl hover:bg-slate-50 active:scale-95 transition-all text-xs font-bold flex items-center gap-1.5 shadow-sm min-h-[36px]"
                           >
                              <Plus className="w-4 h-4" /> Track
                           </button>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        {/* Upcoming Timeline Table / Card List */}
        <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm">
           <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base text-slate-800">Upcoming Subscriptions</h3>
              <CalendarClock className="w-5 h-5 text-slate-400 shrink-0" />
           </div>
           
           <div className="divide-y divide-slate-100">
              {subscriptions.length === 0 && !loading && (
                <div className="p-8 text-center text-slate-400 text-sm">
                  No recurring transactions found. Mark transactions as recurring in your Dashboard to track them here.
                </div>
              )}
              {subscriptions.map((sub, i) => {
                 const nextDate = new Date(sub.date);
                 nextDate.setDate(nextDate.getDate() + 30); 
                 let daysLeft = Math.ceil((nextDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                 
                 if (daysLeft < 0) daysLeft = (daysLeft % 30) + 30;

                 return (
                   <div key={sub.id || i} className="p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                         <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-100 rounded-xl sm:rounded-2xl flex items-center justify-center text-slate-600 font-bold uppercase select-none text-xs sm:text-sm shrink-0">
                            {sub.category.substring(0, 2)}
                         </div>
                         <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-900 capitalize flex gap-2 items-center text-sm sm:text-base truncate">
                               <span className="truncate">{sub.category}</span>
                               {daysLeft <= 5 && (
                                 <span className="bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider shrink-0">
                                   Due Soon
                                 </span>
                               )}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Next bill: {nextDate.toLocaleDateString()}
                            </div>
                         </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                         <div className="font-black text-slate-900 text-base sm:text-lg">₹{Number(sub.amount).toLocaleString()}</div>
                         <div className="text-[11px] sm:text-xs text-slate-400 font-medium">Runs in {daysLeft} days</div>
                      </div>
                   </div>
                 );
              })}
           </div>
        </div>
      </div>
    </main>
  );
}
