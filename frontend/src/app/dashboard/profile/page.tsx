'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '@/lib/db';
import { Lock, Scale, ShieldCheck, UserPlus, Users, Sparkles, Copy, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import JointOptimizer from '@/components/JointOptimizer';
import DashboardHeader from '@/components/DashboardHeader';

export default function ProfilePage() {
  const { user, loading: authLoading, tier } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>({
     assets: 0, debt: 0, emergency_fund: 0, risk_profile: 'moderate', household_id: ''
  });

  const [quizScore, setQuizScore] = useState(5); 

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
     setLoading(true);
     try {
       const data = await getProfile(user.uid);
       if (data) {
          setProfile(data);
       } else {
          const defaultProfile = { id: user.uid, assets: 0, debt: 0, emergency_fund: 0, risk_profile: 'moderate', household_id: crypto.randomUUID() };
          await updateProfile(user.uid, defaultProfile);
          setProfile(defaultProfile);
       }
     } catch (error) {
       console.error('Error fetching profile:', error);
     }
     setLoading(false);
  };

  const handleSaveProfile = async () => {
     if (!user || !profile) return;
     setLoading(true);
     try {
       await updateProfile(user.uid, {
         assets: profile?.assets || 0,
         debt: profile?.debt || 0,
         emergency_fund: profile?.emergency_fund || 0,
         risk_profile: getRiskCategory(quizScore)
       });
       toast.success("Wealth Profile saved!");
       fetchProfile();
     } catch (error: any) {
       toast.error("Failed to save profile: " + error.message);
     }
     setLoading(false);
  };

  const getRiskCategory = (score: number) => {
     if (score <= 3) return 'conservative';
     if (score <= 6) return 'moderate';
     return 'aggressive';
  };

  if (authLoading || (!user && !loading)) {
    return (
       <div className="flex w-full items-center justify-center min-h-[400px]">
          <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
       </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden w-full font-sans relative">
      <DashboardHeader 
        title="Wealth Profile" 
        subtitle="Configure your assets, risk tolerance, and household synchronization."
      />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 relative w-full">
          
        {tier !== 'premium' && (
           <div className="absolute inset-x-0 top-0 z-50 rounded-2xl sm:rounded-3xl backdrop-blur-md bg-white/70 flex flex-col items-center justify-center border border-slate-200 m-2 sm:m-4 md:m-8 p-4 sm:p-8 shadow-2xl overflow-hidden min-h-[380px] sm:min-h-[460px]">
              <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl flex flex-col items-center text-center max-w-sm sm:max-w-md w-full border border-slate-100">
                 <div className="w-12 h-12 sm:w-16 sm:h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-4 sm:mb-6 shrink-0">
                    <Lock className="w-6 h-6 sm:w-8 sm:h-8" />
                 </div>
                 <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Premium Feature</h2>
                 <p className="text-slate-500 mb-6 font-medium text-xs sm:text-sm leading-relaxed">
                   Wealth Profiling and Couple's Sync are advanced coordination tools. Upgrade to Premium to unlock them.
                 </p>
                 <button 
                  onClick={() => router.push('/dashboard/billing')} 
                  className="bg-rose-600 text-white px-6 sm:px-8 py-3.5 rounded-xl font-bold hover:bg-rose-700 active:scale-95 transition-all w-full shadow-lg shadow-rose-600/30 min-h-[44px] text-sm sm:text-base"
                 >
                   Unlock Premium
                 </button>
              </div>
           </div>
        )}

         <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 ${tier !== 'premium' ? 'opacity-30 pointer-events-none blur-sm select-none' : ''}`}>
            {/* Financial Status Section */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm flex flex-col justify-between">
               <div>
                 <h3 className="font-bold text-base sm:text-lg text-slate-800 mb-4 sm:mb-6 flex items-center gap-2">
                   <Scale className="w-5 h-5 text-teal-600 shrink-0"/> Financial Status
                 </h3>
                 
                 <div className="space-y-4">
                    <div>
                       <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">Total Liquid Assets (₹)</label>
                       <input 
                        type="number" 
                        value={profile.assets} 
                        onChange={e => setProfile({...profile, assets: Number(e.target.value)})} 
                        className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-teal-500 outline-none min-h-[44px]" 
                        placeholder="Mutual funds, stocks, savings" 
                       />
                    </div>
                    <div>
                       <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">Total Debt / Loans (₹)</label>
                       <input 
                        type="number" 
                        value={profile.debt} 
                        onChange={e => setProfile({...profile, debt: Number(e.target.value)})} 
                        className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-red-400 outline-none min-h-[44px]" 
                        placeholder="Credit cards, personal loans" 
                       />
                    </div>
                    <div>
                       <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">Emergency Fund (₹)</label>
                       <input 
                        type="number" 
                        value={profile.emergency_fund} 
                        onChange={e => setProfile({...profile, emergency_fund: Number(e.target.value)})} 
                        className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-emerald-500 outline-none min-h-[44px]" 
                        placeholder="Liquid cash assigned for emergencies" 
                       />
                    </div>
                 </div>
               </div>

               <button 
                onClick={handleSaveProfile} 
                disabled={loading} 
                className="w-full py-3.5 bg-teal-600 text-white font-bold rounded-xl mt-6 hover:bg-teal-700 active:scale-95 transition shadow-lg shadow-teal-600/20 min-h-[44px] text-sm sm:text-base disabled:opacity-50"
               >
                  {loading ? 'Saving...' : 'Update Health Profilers'}
               </button>
            </div>

            {/* Risk Profiler & Couple's Sync Card */}
            <div className="space-y-6 sm:space-y-8">
                <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
                   <h3 className="font-bold text-base sm:text-lg text-slate-800 mb-1.5 flex items-center gap-2">
                     <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0"/> Risk Profiler Questionnaire
                   </h3>
                   <p className="text-xs sm:text-sm text-slate-500 mb-4 sm:mb-6 leading-relaxed">
                     Indicate your market behavior. Our AI uses this for SIP recommendations.
                   </p>
                   
                   <div className="space-y-4">
                      <div>
                         <label className="flex flex-col text-xs sm:text-sm font-medium text-slate-700 mb-2">
                            <span>Market drops 20% tomorrow. You:</span>
                            <span className="text-indigo-600 font-bold mt-1 uppercase text-xs">Score: {quizScore}/10 ({getRiskCategory(quizScore)})</span>
                         </label>
                         <input type="range" min="1" max="10" value={quizScore} onChange={e => setQuizScore(Number(e.target.value))} className="w-full accent-indigo-600 cursor-pointer h-2" />
                         <div className="flex justify-between text-xs text-slate-400 font-medium mt-1.5">
                            <span>Panic Sell</span>
                            <span>Hold & Buy More</span>
                         </div>
                      </div>

                      <div className="bg-indigo-50 border border-indigo-100 p-3.5 sm:p-4 rounded-xl text-xs sm:text-sm">
                         <h4 className="font-bold text-indigo-900 mb-1">Automated SIP Suggestion</h4>
                         {getRiskCategory(quizScore) === 'conservative' && <p className="text-indigo-800 leading-relaxed font-medium">Your profile suggests safety. **70% Fixed Income / 30% Equity**. Suggesting Liquid Funds and Bluechip MFs.</p>}
                         {getRiskCategory(quizScore) === 'moderate' && <p className="text-indigo-800 leading-relaxed font-medium">Your profile is balanced. **50% Equity / 50% Debt**. Suggesting Flexi Cap MFs and Nifty50 Indices.</p>}
                         {getRiskCategory(quizScore) === 'aggressive' && <p className="text-indigo-800 leading-relaxed font-medium">Your profile seeks growth. **80% Equity / 20% Debt**. Suggesting Small Cap MFs and Direct Equities.</p>}
                      </div>
                   </div>
                </div>

                <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl text-white relative overflow-hidden group">
                   <h3 className="font-bold text-base sm:text-lg mb-1.5 flex items-center gap-2">
                     <UserPlus className="w-5 h-5 shrink-0"/> Couple's Sync Planner
                   </h3>
                   <p className="text-rose-100 text-xs sm:text-sm mb-4 leading-relaxed">
                     Sync your partner's net worth to unlock joint optimization (HRA/NPS splits) and household FIRE tracking.
                   </p>
                   
                   <div className="space-y-3">
                      <div className="bg-black/20 p-3.5 sm:p-4 rounded-xl border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                         <div className="min-w-0">
                            <div className="text-[10px] text-rose-200 uppercase font-black tracking-widest mb-0.5">Your Household ID</div>
                            <div className="font-mono text-xs sm:text-sm font-black tracking-wider break-all">{profile.household_id || 'GENERATING...'}</div>
                         </div>
                         <button 
                          className="bg-white text-rose-600 px-4 py-2 rounded-xl font-black text-xs shadow-md active:scale-95 transition-transform flex items-center justify-center gap-1.5 shrink-0 min-h-[36px]" 
                          onClick={() => {
                            navigator.clipboard.writeText(profile.household_id);
                            toast.success('Household ID copied!');
                          }}
                         >
                            <Copy className="w-3.5 h-3.5" /> COPY ID
                         </button>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                         <input 
                            type="text" 
                            placeholder="Paste Partner's ID" 
                            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-base sm:text-sm placeholder:text-rose-200/50 outline-none focus:bg-white/20 transition-all min-h-[44px]"
                            id="partner-id-input"
                         />
                         <button 
                            className="bg-rose-900/50 hover:bg-rose-900/70 text-white px-6 py-3 rounded-xl font-bold text-sm border border-white/20 transition-all active:scale-95 shrink-0 min-h-[44px] flex items-center justify-center"
                            onClick={async () => {
                               const idInput = (document.getElementById('partner-id-input') as HTMLInputElement)?.value;
                               if (!idInput) return toast.error('Please enter an ID');
                               
                               setLoading(true);
                               try {
                                 if (!user) {
                                   toast.error('You must be logged in');
                                   return;
                                 }
                                 await updateProfile(user.uid, { household_id: idInput.trim() });
                                 toast.success('Household Synchronized!');
                                 fetchProfile();
                               } catch (error: any) {
                                 toast.error('Sync failed: ' + error.message);
                               }
                               setLoading(false);
                            }}
                         >
                            SYNC
                         </button>
                      </div>
                   </div>

                   {profile.household_id && (
                      <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                         <div className="flex items-center gap-2.5">
                            <Sparkles className="w-4 h-4 text-rose-200 shrink-0" />
                            <span className="text-xs font-bold uppercase tracking-wider text-rose-100">Household Connection Active</span>
                         </div>
                         <button 
                          className="text-[11px] font-bold uppercase text-rose-200 bg-rose-900/50 px-3 py-1.5 rounded-lg hover:bg-rose-900/70 transition-colors self-end sm:self-auto min-h-[32px]" 
                          onClick={async () => {
                            if (!confirm('Disconnect from Household?')) return;
                            const newId = crypto.randomUUID();
                            await updateProfile(user?.uid || '', { household_id: newId });
                            fetchProfile();
                            toast.success('Disconnected');
                          }}
                         >
                            RESET
                         </button>
                      </div>
                   )}
                </div>
            </div>
         </div>
         {profile && profile.household_id && user && <JointOptimizer householdId={profile.household_id} currentUserId={user.uid} />}
      </div>
    </main>
  );
}
