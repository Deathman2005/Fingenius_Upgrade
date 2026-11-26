'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { Sparkles, Activity, Rocket, TrendingUp, Target, Calculator, Lock, CheckCircle2, ShieldCheck, ArrowDownRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardHeader from '@/components/DashboardHeader';

export default function FirePlannerPage() {
  const { user, loading: authLoading, tier } = useAuth();
  const router = useRouter();

  // FIRE Inputs
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(50);
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(50000);
  const [inflationRate, setInflationRate] = useState<number>(6);
  const [expectedReturn, setExpectedReturn] = useState<number>(12);
  const [currentCorpus, setCurrentCorpus] = useState<number>(500000); 

  const fireData = useMemo(() => {
    const yearsToRetire = Math.max(0, retirementAge - currentAge);
    
    const futureMonthlyExpense = monthlyExpenses * Math.pow(1 + inflationRate/100, yearsToRetire);
    
    const safeWithdrawalRate = 0.04;
    const requiredCorpus = (futureMonthlyExpense * 12) / safeWithdrawalRate;

    const monthlyRate = expectedReturn / 100 / 12;
    const nMonths = yearsToRetire * 12;
    const fvCurrent = currentCorpus * Math.pow(1 + expectedReturn/100, yearsToRetire);
    const deficitToTarget = Math.max(0, requiredCorpus - fvCurrent);
    
    let requiredSip = 0;
    if (monthlyRate > 0 && nMonths > 0) {
       requiredSip = deficitToTarget / ((Math.pow(1 + monthlyRate, nMonths) - 1) / monthlyRate * (1 + monthlyRate));
    }

    const roadmap = [];
    let runningCorpus = currentCorpus;
    const annualSip = requiredSip * 12;

    const thresholds = [0.25, 0.5, 0.75, 1];
    let nextThresholdIndex = 0;

    for (let i = 0; i <= yearsToRetire; i++) {
       const age = currentAge + i;
       if (i > 0) {
          runningCorpus = runningCorpus * (1 + expectedReturn/100) + annualSip;
       }

       if (nextThresholdIndex < thresholds.length && runningCorpus >= requiredCorpus * thresholds[nextThresholdIndex]) {
          roadmap.push({
             type: 'milestone',
             label: `${thresholds[nextThresholdIndex] * 100}% Milestone`,
             age: age,
             corpus: runningCorpus,
             icon: CheckCircle2,
             color: 'text-emerald-500'
          });
          nextThresholdIndex++;
       }

       if (i === Math.floor(yearsToRetire / 2)) {
          roadmap.push({
             type: 'insurance',
             label: 'Term Plan Portfolio Review',
             age: age,
             desc: 'Ensure coverage is 15x current liability.',
             icon: ShieldCheck,
             color: 'text-indigo-500'
          });
       }
    }

    const chartData = [];
    let chartCorpus = currentCorpus;
    for (let i = 0; i <= yearsToRetire; i++) {
       if (i > 0) chartCorpus = chartCorpus * (1 + expectedReturn/100) + annualSip;
       chartData.push({ age: `Age ${currentAge + i}`, corpus: Math.round(chartCorpus) });
    }

    return {
      futureExpense: Math.round(futureMonthlyExpense),
      targetCorpus: Math.round(requiredCorpus),
      requiredSip: Math.round(requiredSip),
      chartData,
      roadmap,
      currentAllocation: { equity: 80, debt: 20 },
      finalAllocation: { equity: 40, debt: 60 }
    };
  }, [currentAge, retirementAge, monthlyExpenses, inflationRate, expectedReturn, currentCorpus]);

  if (authLoading || !user) {
    return (
       <div className="flex w-full items-center justify-center min-h-[400px]">
          <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
       </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden w-full font-sans relative">
      <DashboardHeader 
        title="FIRE Planner" 
        subtitle="Financial Independence, Retire Early roadmap simulation."
        badge="Early Access"
      />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 relative w-full">

        {tier !== 'premium' && (
           <div className="absolute inset-x-0 top-0 z-50 rounded-2xl sm:rounded-3xl backdrop-blur-md bg-white/70 flex flex-col items-center justify-center border border-slate-200 m-2 sm:m-4 md:m-8 p-4 sm:p-8 shadow-2xl overflow-hidden min-h-[380px] sm:min-h-[460px]">
              <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl flex flex-col items-center text-center max-w-sm sm:max-w-md w-full border border-slate-100">
                 <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4 sm:mb-6 shrink-0">
                    <Lock className="w-6 h-6 sm:w-8 sm:h-8" />
                 </div>
                 <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Premium Feature</h2>
                 <p className="text-slate-500 mb-6 font-medium text-xs sm:text-sm leading-relaxed">
                   The FIRE Planning Engine mathematically simulates multi-decade asset compounding. Upgrade to map your retirement.
                 </p>
                 <button 
                  onClick={() => router.push('/dashboard/billing')} 
                  className="bg-orange-600 text-white px-6 sm:px-8 py-3.5 rounded-xl font-bold hover:bg-orange-700 active:scale-95 transition-all w-full shadow-lg shadow-orange-600/30 min-h-[44px] text-sm sm:text-base"
                 >
                   Unlock Premium
                 </button>
              </div>
           </div>
        )}

        <div className={`${tier !== 'premium' ? 'opacity-30 pointer-events-none blur-sm select-none' : ''} space-y-6 sm:space-y-8`}>
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              {/* Left Column: Form Controls */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm h-fit">
                 <div className="flex items-center gap-2 mb-4 sm:mb-6 text-slate-800">
                    <Calculator className="w-5 h-5 text-orange-500 shrink-0" />
                    <h3 className="font-bold text-base sm:text-lg">Your Variables</h3>
                 </div>

                 <div className="space-y-4 sm:space-y-5">
                    <div>
                       <label className="flex justify-between text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
                          <span>Current Age</span> <span className="text-orange-600 font-bold">{currentAge}</span>
                       </label>
                       <input type="range" min="20" max="60" value={currentAge} onChange={e => setCurrentAge(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer h-2" />
                    </div>
                    <div>
                       <label className="flex justify-between text-xs sm:text-sm font-medium text-slate-700 mb-1.5">
                          <span>Retirement Age</span> <span className="text-orange-600 font-bold">{retirementAge}</span>
                       </label>
                       <input type="range" min={currentAge+1} max="75" value={retirementAge} onChange={e => setRetirementAge(Number(e.target.value))} className="w-full accent-orange-500 cursor-pointer h-2" />
                    </div>
                    <div>
                       <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">Current Monthly Expenses (₹)</label>
                       <input type="number" value={monthlyExpenses} onChange={e => setMonthlyExpenses(Number(e.target.value))} className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-orange-500 outline-none min-h-[44px]" />
                    </div>
                    <div>
                       <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">Existing Corpus (₹)</label>
                       <input type="number" value={currentCorpus} onChange={e => setCurrentCorpus(Number(e.target.value))} className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-orange-500 outline-none min-h-[44px]" />
                    </div>
                    <div>
                       <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">Expected Return Rate (%)</label>
                       <input type="number" value={expectedReturn} onChange={e => setExpectedReturn(Number(e.target.value))} className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-orange-500 outline-none min-h-[44px]" />
                    </div>
                    <div>
                       <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">Inflation Rate (%)</label>
                       <input type="number" value={inflationRate} onChange={e => setInflationRate(Number(e.target.value))} className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-orange-500 outline-none min-h-[44px]" />
                    </div>
                 </div>
              </div>

              {/* Right Column: Key Stats & Trajectory Chart */}
              <div className="lg:col-span-8 space-y-4 sm:space-y-6">
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 sm:p-5 text-white shadow-lg shadow-orange-500/20">
                       <div className="text-orange-100 text-xs font-semibold uppercase tracking-wider mb-1">Target FIRE Corpus</div>
                       <div className="text-2xl sm:text-3xl font-black tracking-tight">₹{(fireData.targetCorpus / 10000000).toFixed(2)} Cr</div>
                       <div className="text-orange-100/80 text-[11px] mt-1.5">Adjusted for {inflationRate}% inflation</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                       <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5"><Target className="w-3.5 h-3.5"/> Target Monthly SIP</div>
                       <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">₹{fireData.requiredSip.toLocaleString()}</div>
                       <div className="text-slate-400 text-[11px] mt-1.5 font-medium">To retire at {retirementAge} securely</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                       <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5"/> Monthly at {retirementAge}</div>
                       <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">₹{fireData.futureExpense.toLocaleString()}</div>
                       <div className="text-slate-400 text-[11px] mt-1.5 font-medium">Future equivalent value</div>
                    </div>
                 </div>

                 <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm overflow-hidden">
                    <h3 className="font-bold text-base sm:text-lg text-slate-800 mb-4 sm:mb-6 flex items-center gap-2">Corpus Growth Trajectory</h3>
                    <div className="h-64 sm:h-80 w-full">
                       <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={fireData.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                           <defs>
                             <linearGradient id="colorCorpus" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                               <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <XAxis dataKey="age" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                           <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${(val/10000000).toFixed(1)}Cr`} width={55} />
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                           <Tooltip 
                             formatter={(value: any) => `₹${(Number(value) / 10000000).toFixed(2)} Cr`}
                             contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                           />
                           <Area type="monotone" dataKey="corpus" name="Projected Corpus" stroke="#f97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCorpus)" />
                         </AreaChart>
                       </ResponsiveContainer>
                    </div>
                 </div>
              </div>
           </div>

           {/* AI Freedom Roadmap & Glide Path */}
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm">
                 <h3 className="font-black text-xl sm:text-2xl text-slate-900 tracking-tight mb-6">AI Freedom Roadmap</h3>
                 <div className="space-y-6 sm:space-y-8 relative before:absolute before:inset-0 before:ml-4 sm:before:ml-5 before:h-full before:w-0.5 before:bg-slate-100">
                    {fireData.roadmap.map((item, i) => (
                       <div key={i} className="relative flex items-start gap-4 sm:gap-6 group">
                          <div className={`shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl border-4 border-white shadow-md flex items-center justify-center relative z-10 transition-transform ${item.type === 'milestone' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
                             <item.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                             <div className="flex justify-between items-center mb-1 gap-2 flex-wrap">
                                <span className="font-bold text-base sm:text-lg text-slate-800 tracking-tight">{item.label}</span>
                                <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-lg uppercase tracking-wider">Age {item.age}</span>
                             </div>
                             {item.desc && <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>}
                             {item.corpus && <p className="text-xs sm:text-sm text-emerald-600 font-black mt-0.5">Target: ₹{(item.corpus / 10000000).toFixed(2)} Cr</p>}
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm flex flex-col justify-between">
                 <div>
                   <h3 className="font-black text-xl sm:text-2xl text-slate-900 tracking-tight mb-1.5">AI Glide Path Strategy</h3>
                   <p className="text-slate-500 text-xs sm:text-sm font-medium mb-6">Shifting from growth to stability as you approach retirement.</p>
                   
                   <div className="space-y-6 sm:space-y-8">
                      <div>
                         <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Initial Strategy (Age {currentAge})</div>
                         <div className="w-full h-12 bg-slate-50 rounded-xl overflow-hidden flex p-1 gap-1 border border-slate-100 text-xs font-bold text-white">
                            <div className="h-full bg-indigo-600 rounded-lg flex items-center justify-center truncate px-2" style={{ width: `${fireData.currentAllocation.equity}%` }}>EQ {fireData.currentAllocation.equity}%</div>
                            <div className="h-full bg-orange-500 rounded-lg flex items-center justify-center truncate px-2" style={{ width: `${fireData.currentAllocation.debt}%` }}>DEBT {fireData.currentAllocation.debt}%</div>
                         </div>
                      </div>

                      <div className="flex justify-center relative">
                         <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-full h-0.5 bg-slate-100"></div>
                         </div>
                         <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-md relative z-10">
                            <ArrowDownRight className="w-5 h-5 text-slate-400" />
                         </div>
                      </div>

                      <div>
                         <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Retirement Strategy (Age {retirementAge})</div>
                         <div className="w-full h-12 bg-slate-50 rounded-xl overflow-hidden flex p-1 gap-1 border border-slate-100 text-xs font-bold text-white">
                            <div className="h-full bg-indigo-600/70 rounded-lg flex items-center justify-center truncate px-2" style={{ width: `${fireData.finalAllocation.equity}%` }}>EQ {fireData.finalAllocation.equity}%</div>
                            <div className="h-full bg-orange-500/70 rounded-lg flex items-center justify-center truncate px-2" style={{ width: `${fireData.finalAllocation.debt}%` }}>DEBT {fireData.finalAllocation.debt}%</div>
                         </div>
                      </div>
                   </div>
                 </div>
                 
                 <div className="mt-6 p-4 sm:p-5 bg-indigo-50 border border-indigo-100 rounded-2xl relative overflow-hidden">
                    <div className="flex items-center gap-2 mb-1.5">
                       <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                       <span className="font-bold text-xs uppercase tracking-wider text-indigo-900">AI Strategy Insight</span>
                    </div>
                    <p className="text-xs sm:text-sm text-indigo-900/80 font-medium leading-relaxed">
                      Gradually transitioning to 40% equity shields your wealth from sequence-of-return risk while keeping liquid cashflow active.
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </main>
  );
}
