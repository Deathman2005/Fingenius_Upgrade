'use client';

import { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Scale, 
  TrendingUp, 
  ChevronLeft, 
  ShieldAlert, 
  Zap, 
  Target,
  X
} from 'lucide-react';
import { getProfile, updateProfile } from '@/lib/db';
import toast from 'react-hot-toast';

interface HealthScoreWizardProps {
  onClose: () => void;
  onComplete: () => void;
  userId: string;
}

export default function HealthScoreWizard({ onClose, onComplete, userId }: HealthScoreWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState({
    emergency_months: 0,
    has_term_insurance: false,
    has_health_insurance: false,
    asset_breakdown: 'mostly_savings',
    monthly_debt_emi: 0,
    monthly_income: 0,
    tax_regime: 'new',
    retirement_target_age: 60,
    current_age: 30,
  });

  useEffect(() => {
    async function fetchExistingProfile() {
      try {
        const pData: any = await getProfile(userId);
        if (pData) {
          setData(prev => ({
            ...prev,
            emergency_months: Math.round((pData.emergency_fund || 0) / Math.max(1, pData.monthly_income || 50000)),
            monthly_income: pData.monthly_income || 0,
            monthly_debt_emi: Math.round((pData.debt || 0) / 12),
          }));
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    }
    fetchExistingProfile();
  }, [userId]);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleFinish = async () => {
    setLoading(true);
    try {
      await updateProfile(userId, {
        emergency_fund: data.emergency_months * (data.monthly_income * 0.7),
        debt: data.monthly_debt_emi * 12,
        risk_profile: data.asset_breakdown === 'stocks' || data.asset_breakdown === 'mix' ? 'aggressive' : 'moderate',
        monthly_income: data.monthly_income,
      });

      toast.success('Financial Wellness Profile Updated!');
      onComplete();
    } catch (err: any) {
      toast.error('Failed to save assessment: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-2 sm:mb-4">
              <ShieldAlert className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">Emergency Preparedness</h3>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">How many months of basic expenses do you have saved in a liquid bank account today?</p>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-2">
              {[0, 1, 3, 6].map(m => (
                <button 
                  key={m} 
                  type="button"
                  onClick={() => { setData({...data, emergency_months: m}); nextStep(); }}
                  className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all font-bold text-center min-h-[44px] text-xs sm:text-sm ${data.emergency_months === m ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-100 hover:border-slate-300 text-slate-600'}`}
                >
                  {m === 0 ? 'Zero' : `${m} Months`}
                </button>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-right-4 duration-200">
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-2 sm:mb-4">
              <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">Insurance Coverage</h3>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">Select the insurance policies you currently hold independently.</p>
            <div className="space-y-3 pt-2 text-left">
               <label className="flex items-center gap-3 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors min-h-[44px]">
                  <input type="checkbox" checked={data.has_term_insurance} onChange={e => setData({...data, has_term_insurance: e.target.checked})} className="w-5 h-5 accent-indigo-600 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-800 text-sm sm:text-base">Term Life Insurance</div>
                    <div className="text-xs text-slate-500 font-medium">At least 10x your annual income.</div>
                  </div>
               </label>
               <label className="flex items-center gap-3 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors min-h-[44px]">
                  <input type="checkbox" checked={data.has_health_insurance} onChange={e => setData({...data, has_health_insurance: e.target.checked})} className="w-5 h-5 accent-indigo-600 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-800 text-sm sm:text-base">Health Insurance</div>
                    <div className="text-xs text-slate-500 font-medium">Private cover for you or your family.</div>
                  </div>
               </label>
            </div>
            <button type="button" onClick={nextStep} className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold mt-4 shadow-lg shadow-indigo-600/20 min-h-[44px] text-sm sm:text-base active:scale-95">Continue</button>
          </div>
        );
      case 3:
        return (
           <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-right-4 duration-200">
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-2 sm:mb-4">
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">Investment Diversification</h3>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">Where is the majority of your current wealth invested?</p>
            <div className="grid grid-cols-1 gap-2.5 sm:gap-3 pt-2 text-left">
              {[
                { id: 'mostly_savings', label: 'Mostly FD & Savings', sub: 'Conservative' },
                { id: 'mutual_funds', label: 'Mutual Funds / Gold', sub: 'Balanced' },
                { id: 'stocks', label: 'Direct Stocks / Crypto', sub: 'Aggressive' },
                { id: 'mix', label: 'Balanced Mix', sub: 'Diversified' },
              ].map(item => (
                <button 
                  key={item.id} 
                  type="button"
                  onClick={() => { setData({...data, asset_breakdown: item.id}); nextStep(); }}
                  className={`p-3.5 sm:p-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl border-2 text-left transition-all font-bold min-h-[44px] ${data.asset_breakdown === item.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-100 hover:border-slate-300'}`}
                >
                  <div className={`text-sm sm:text-base ${data.asset_breakdown === item.id ? 'text-emerald-700' : 'text-slate-700'}`}>{item.label}</div>
                  <div className="text-xs text-slate-400 font-medium">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-right-4 duration-200">
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 text-slate-800 rounded-2xl flex items-center justify-center mb-2 sm:mb-4">
              <Scale className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">Debt Health</h3>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">Tell us about your monthly income and loan repayments (EMI).</p>
            <div className="space-y-3 pt-2">
               <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">Monthly In-hand Income (₹)</label>
                  <input type="number" value={data.monthly_income} onChange={e => setData({...data, monthly_income: Number(e.target.value)})} className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-bold min-h-[44px] text-base sm:text-sm" placeholder="e.g. 100000" />
               </div>
               <div>
                  <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">Total Monthly EMIs (₹)</label>
                  <input type="number" value={data.monthly_debt_emi} onChange={e => setData({...data, monthly_debt_emi: Number(e.target.value)})} className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-bold min-h-[44px] text-base sm:text-sm" placeholder="e.g. 25000" />
               </div>
               <button type="button" onClick={nextStep} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold mt-3 shadow-lg active:scale-95 transition-all min-h-[44px] text-sm sm:text-base">Next Step</button>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-right-4 duration-200">
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-2 sm:mb-4">
              <Zap className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">Tax Efficiency</h3>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">Which tax regime are you currently opting for this year?</p>
            <div className="grid grid-cols-1 gap-2.5 sm:gap-3 pt-2 text-left">
              {[
                { id: 'new', label: 'New Tax Regime', sub: 'Default (Simplified)' },
                { id: 'old', label: 'Old Tax Regime', sub: 'Claiming House Rent / 80C' },
                { id: 'unsure', label: 'I am not sure', sub: 'Let AI help me decide later' },
              ].map(item => (
                <button 
                  key={item.id} 
                  type="button"
                  onClick={() => { setData({...data, tax_regime: item.id}); nextStep(); }}
                  className={`p-3.5 sm:p-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl border-2 text-left transition-all font-bold min-h-[44px] ${data.tax_regime === item.id ? 'border-purple-500 bg-purple-50' : 'border-slate-100 hover:border-slate-300'}`}
                >
                  <div className={`text-sm sm:text-base ${data.tax_regime === item.id ? 'text-purple-700' : 'text-slate-700'}`}>{item.label}</div>
                  <div className="text-xs text-slate-400 font-medium">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-right-4 duration-200">
             <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-2 sm:mb-4">
              <Target className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-tight">Retirement Readiness</h3>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">Final step: What is your target age to reach financial freedom?</p>
            <div className="pt-4 px-2">
               <div className="flex justify-between font-bold text-orange-600 mb-2 text-sm sm:text-base">
                 <span>Age {data.retirement_target_age}</span>
               </div>
               <input 
                type="range" 
                min={data.current_age + 5} 
                max="75" 
                value={data.retirement_target_age} 
                onChange={e => setData({...data, retirement_target_age: Number(e.target.value)})} 
                className="w-full accent-orange-500 h-2 bg-orange-100 rounded-lg appearance-none cursor-pointer" 
               />
               <div className="flex justify-between text-xs text-slate-400 font-medium mt-2">
                  <span>Early Retirement</span>
                  <span>Standard</span>
               </div>
            </div>
            <button 
              type="button"
              onClick={handleFinish} 
              disabled={loading} 
              className="w-full bg-orange-600 text-white py-3.5 rounded-xl font-bold mt-6 shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 min-h-[44px] text-sm sm:text-base active:scale-95 disabled:opacity-50"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Complete Assessment'}
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} aria-hidden="true" />
      <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl relative overflow-hidden flex flex-col max-h-[92dvh] animate-in fade-in zoom-in-95 duration-150">
        {/* Progress Bar */}
        <div className="h-1.5 sm:h-2 w-full bg-slate-100">
           <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${(step / 6) * 100}%` }} />
        </div>

        <div className="p-4 sm:p-6 md:p-8 flex-1 overflow-y-auto overscroll-contain">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-widest text-slate-400">Step {step} of 6</span>
            <div className="flex items-center gap-2">
              {step > 1 && (
                <button type="button" onClick={prevStep} className="text-xs sm:text-sm font-bold text-slate-500 hover:text-slate-700 flex items-center gap-1 transition-colors p-1.5 rounded-lg min-h-[36px]">
                   <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}
              <button 
                type="button" 
                onClick={onClose} 
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
                aria-label="Close wizard"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {renderStep()}
        </div>

        {/* Brand footer */}
        <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-2 shrink-0">
           <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
           </div>
           <span className="text-[11px] sm:text-xs font-bold text-slate-400 tracking-tight uppercase">FinGenius AI Assessment</span>
        </div>
      </div>
    </div>
  );
}
