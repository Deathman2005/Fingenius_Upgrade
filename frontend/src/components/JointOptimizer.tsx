'use client';

import { useState, useEffect } from 'react';
import { getProfile, getPartner } from '@/lib/db';
import { fetchApi } from '@/lib/api';
import { Users, TrendingUp, ShieldCheck, ArrowRight, IndianRupee, PieChart, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface JointStrategy {
  jointNetWorth: number;
  hraStrategy: string;
  npsStrategy: string;
  sipSplit: string;
  insuranceStrategy: string;
  topInsight: string;
}

export default function JointOptimizer({ householdId, currentUserId }: { householdId: string, currentUserId: string }) {
  const [partner, setPartner] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [strategy, setStrategy] = useState<JointStrategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    if (householdId) fetchData();
  }, [householdId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const partnerData = await getPartner(householdId, currentUserId);
      const userData = await getProfile(currentUserId);

      if (partnerData) setPartner(partnerData);
      if (userData) setCurrentUser(userData);
    } catch (error) {
      console.error('Error fetching joint data:', error);
    }
    
    setLoading(false);
  };

  const handleOptimize = async () => {
    if (!partner || !currentUser) return;
    setIsOptimizing(true);
    try {
      const res = await fetchApi('/api/joint-optimize', {
        method: 'POST',
        body: JSON.stringify({ userId: currentUserId, partnerId: partner.id })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setStrategy(data);
      toast.success('Household strategy optimized!');
    } catch (err: any) {
      toast.error('Optimization failed: ' + err.message);
    } finally {
      setIsOptimizing(false);
    }
  };

  if (loading) return <div className="p-6 text-center text-slate-400 text-sm animate-pulse">Analyzing Household Data...</div>;
  if (!partner) return null;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-sm relative overflow-hidden">
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 mb-6 sm:mb-8 relative z-10">
            <div>
               <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <PieChart className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600 shrink-0" />
                  <span>Joint Wealth Optimization</span>
               </h3>
               <p className="text-slate-500 font-medium text-xs sm:text-sm mt-1">AI-driven household efficiency for tax & growth.</p>
            </div>
            {!strategy && !isOptimizing && (
               <button 
                  onClick={handleOptimize}
                  className="w-full sm:w-auto bg-emerald-600 text-white px-6 sm:px-8 py-3 rounded-xl font-black text-xs sm:text-sm shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-2 group min-h-[44px]"
               >
                  <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  <span>SYNC & OPTIMIZE</span>
               </button>
            )}
            {isOptimizing && (
               <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs sm:text-sm animate-pulse min-h-[44px]">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>AI CALIBRATING...</span>
               </div>
            )}
            {strategy && (
               <div className="bg-emerald-100 text-emerald-700 px-3.5 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Analyzed
               </div>
            )}
         </div>

         {/* Joint Stats Summary */}
         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-6 mb-6 sm:mb-8 relative z-10">
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Household Assets</div>
               <div className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 flex items-center truncate">
                  <IndianRupee className="w-5 h-5 opacity-40 shrink-0" />
                  {((partner.assets || 0) + (currentUser?.assets || 0)).toLocaleString()}
               </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Household Debt</div>
               <div className="text-xl sm:text-2xl md:text-3xl font-black text-rose-600 flex items-center truncate">
                  <IndianRupee className="w-5 h-5 opacity-40 shrink-0" />
                  {((partner.debt || 0) + (currentUser?.debt || 0)).toLocaleString()}
               </div>
            </div>
            <div className="bg-emerald-600 rounded-2xl p-4 sm:p-5 text-white shadow-lg shadow-emerald-600/20 sm:col-span-2 md:col-span-1">
               <div className="text-[10px] font-black text-emerald-100 uppercase tracking-widest mb-1">Joint Net Worth</div>
               <div className="text-xl sm:text-2xl md:text-3xl font-black flex items-center truncate">
                  <IndianRupee className="w-5 h-5 opacity-50 shrink-0" />
                  {strategy?.jointNetWorth?.toLocaleString() || (((partner.assets || 0) + (currentUser?.assets || 0)) - ((partner.debt || 0) + (currentUser?.debt || 0))).toLocaleString()}
               </div>
            </div>
         </div>

         {strategy ? (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 relative z-10 animate-in fade-in zoom-in-95 duration-500">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
                   <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                         <TrendingUp className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">Tax Optimization Results</h4>
                   </div>
                   
                   <div className="space-y-3">
                      <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100/60">
                         <div className="text-[10px] font-black text-indigo-600 uppercase mb-1">HRA Strategy</div>
                         <p className="text-xs sm:text-sm font-semibold text-indigo-950 leading-relaxed">{strategy.hraStrategy}</p>
                      </div>
                      <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100/60">
                         <div className="text-[10px] font-black text-indigo-600 uppercase mb-1">NPS Matching</div>
                         <p className="text-xs sm:text-sm font-semibold text-indigo-950 leading-relaxed">{strategy.npsStrategy}</p>
                      </div>
                   </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
                   <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                         <ShieldCheck className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">Asset & Risk Strategy</h4>
                   </div>

                   <div className="space-y-3">
                      <div className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-100/60">
                         <div className="text-[10px] font-black text-emerald-600 uppercase mb-1">SIP Splitting</div>
                         <p className="text-xs sm:text-sm font-semibold text-emerald-950 leading-relaxed">{strategy.sipSplit}</p>
                      </div>
                      <div className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-100/60">
                         <div className="text-[10px] font-black text-emerald-600 uppercase mb-1">Insurance Advisory</div>
                         <p className="text-xs sm:text-sm font-semibold text-emerald-950 leading-relaxed">{strategy.insuranceStrategy}</p>
                      </div>
                   </div>
                </div>

                <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden">
                   <h5 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1.5">Master Household Insight</h5>
                   <p className="text-sm sm:text-base md:text-lg font-bold leading-relaxed italic text-slate-100">"{strategy.topInsight}"</p>
                </div>
             </div>
         ) : (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 sm:p-12 text-center relative z-10 group cursor-pointer" onClick={handleOptimize}>
               <Users className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3 group-hover:scale-110 transition-transform" />
               <h4 className="text-base sm:text-lg font-bold text-slate-800 mb-1">Household Accounts Connected</h4>
               <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto font-medium">Click "SYNC & OPTIMIZE" above to generate joint tax and investment strategies.</p>
            </div>
         )}
      </div>
    </div>
  );
}
