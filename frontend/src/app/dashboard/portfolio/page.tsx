'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Sparkles, Activity, Rocket, UploadCloud, FileText, Crosshair, TrendingUp, Loader2, IndianRupee, Lock, PieChart, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import Tesseract from 'tesseract.js';
import DashboardHeader from '@/components/DashboardHeader';

export default function PortfolioXrayPage() {
  const { user, loading: authLoading, tier } = useAuth();
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [portfolioData, setPortfolioData] = useState<any>(null);

  if (authLoading || !user) {
    return (
       <div className="flex w-full items-center justify-center min-h-[400px]">
          <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
       </div>
    );
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      setIsScanning(true);
      setPortfolioData(null);
      
      let text = '';
      
      if (file.type === 'application/pdf') {
        setIsScanning(false);
        setIsAnalyzing(true);
        toast.loading('Running deep X-Ray Analysis from PDF...', { id: 'xray' });

        const formData = new FormData();
        formData.append('file', file);
        formData.append('userId', user.uid);

        const analysisRes = await fetchApi('/api/portfolio', {
          method: 'POST',
          body: formData
        });
        
        const data = await analysisRes.json();
        if (data.error) throw new Error(data.error);

        setPortfolioData(data);
        toast.success('PDF X-Ray Scan Complete!', { id: 'xray' });
      } else {
        const imageUrl = URL.createObjectURL(file);
        const result = await Tesseract.recognize(imageUrl, 'eng');
        text = result.data.text;
        
        setIsScanning(false);
        setIsAnalyzing(true);
        toast.loading('Running deep X-Ray Analysis...', { id: 'xray' });

        const analysisRes = await fetchApi('/api/portfolio', {
          method: 'POST',
          body: JSON.stringify({ text, userId: user.uid })
        });
        
        const data = await analysisRes.json();
        if (data.error) throw new Error(data.error);

        setPortfolioData(data);
        toast.success('X-Ray Scan Complete!', { id: 'xray' });
      }

    } catch (err: any) {
      toast.error('Scan failed: ' + err.message, { id: 'xray' });
    } finally {
      setIsScanning(false);
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden w-full font-sans relative">
      <DashboardHeader 
        title="MF Portfolio X-Ray" 
        subtitle="Scan statements for overlap & expense analysis."
      />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 pb-20 relative w-full">

        {tier !== 'premium' && (
           <div className="absolute inset-x-0 top-0 z-50 rounded-2xl sm:rounded-3xl backdrop-blur-md bg-white/70 flex flex-col items-center justify-center border border-slate-200 m-2 sm:m-4 md:m-8 p-4 sm:p-8 shadow-2xl overflow-hidden min-h-[380px] sm:min-h-[460px]">
              <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl flex flex-col items-center text-center max-w-sm sm:max-w-md w-full border border-slate-100">
                 <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 sm:mb-6 shrink-0">
                    <Lock className="w-6 h-6 sm:w-8 sm:h-8" />
                 </div>
                 <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Premium Feature</h2>
                 <p className="text-slate-500 mb-6 font-medium text-xs sm:text-sm leading-relaxed">
                   Mutual Fund X-Ray is an advanced AI intelligence tool calculating live exposures. Upgrade to Premium to unlock it.
                 </p>
                 <button 
                  onClick={() => router.push('/dashboard/billing')} 
                  className="bg-blue-600 text-white px-6 sm:px-8 py-3.5 rounded-xl font-bold hover:bg-blue-700 active:scale-95 transition-all w-full shadow-lg shadow-blue-600/30 min-h-[44px] text-sm sm:text-base"
                 >
                   Unlock Premium
                 </button>
              </div>
           </div>
        )}

        <div className={tier !== 'premium' ? 'opacity-30 pointer-events-none blur-sm select-none space-y-6 sm:space-y-8' : 'space-y-6 sm:space-y-8'}>
          <div className="bg-white border-2 border-dashed border-blue-200 bg-blue-50/30 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center flex flex-col items-center justify-center relative overflow-hidden transition-colors hover:bg-blue-50/80">
             <input type="file" accept="image/*,application/pdf" onChange={handleFileUpload} className="hidden" ref={fileInputRef} />
             
             {isScanning || isAnalyzing ? (
                <div className="flex flex-col items-center gap-3 sm:gap-4 text-blue-600">
                   <Loader2 className="w-10 h-10 sm:w-12 sm:h-12 animate-spin" />
                   <div className="font-bold text-base sm:text-lg">{isScanning ? 'Extracting text via Tesseract OCR...' : 'AI scanning for Fund Overlaps...'}</div>
                   <p className="text-xs sm:text-sm text-blue-500 max-w-md leading-relaxed">Cross-checking mutual fund constituent databases to calculate true exposure safely in your browser.</p>
                </div>
             ) : (
                <>
                   <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-sm">
                      <Crosshair className="w-8 h-8 sm:w-10 sm:h-10" />
                   </div>
                   <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Upload CAMS / KFintech Statement</h2>
                   <p className="text-slate-500 max-w-lg mx-auto mb-6 sm:mb-8 font-medium text-xs sm:text-sm leading-relaxed">
                     Upload a PDF or image of your Mutual Fund statement holding summary. We calculate Equity vs Debt, parse fund names, and flag overlaps.
                   </p>
                   <button 
                    onClick={() => fileInputRef.current?.click()} 
                    className="w-full sm:w-auto bg-blue-600 text-white px-6 sm:px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-600/30 hover:bg-blue-700 active:scale-95 transition-all min-h-[44px] text-sm sm:text-base"
                   >
                      Scan Statement (PDF or Image)
                   </button>
                </>
             )}
          </div>

          {portfolioData && (
              <div className="animate-in slide-in-from-bottom-8 duration-500 space-y-6 sm:space-y-8">
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
                    <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-6 shadow-xl border border-slate-800 relative group overflow-hidden">
                       <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Total Portfolio</div>
                       <div className="text-2xl sm:text-3xl font-black tracking-tight mt-1 flex items-center">
                          <IndianRupee className="w-5 h-5 sm:w-6 sm:h-6 mr-1 opacity-50"/>
                          {portfolioData.totalValue?.toLocaleString()}
                       </div>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 relative group overflow-hidden">
                       <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Estimated XIRR</div>
                       <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight mt-1 flex items-center">
                          {portfolioData.estimatedXirr}%
                          <TrendingUp className="w-5 h-5 ml-1.5 text-emerald-500" />
                       </div>
                       <div className="text-[10px] text-slate-400 mt-1.5 font-bold">Benchmark: {portfolioData.benchmarkReturn}%</div>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
                       <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Equity Exposure</div>
                       <div className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight mt-1">{portfolioData.equityPercent}%</div>
                       <div className="w-full bg-slate-100 h-2 rounded-full mt-2.5 overflow-hidden">
                          <div className="bg-indigo-500 h-full rounded-full transition-all duration-700" style={{ width: `${portfolioData.equityPercent}%` }}></div>
                       </div>
                    </div>

                    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
                       <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Debt Exposure</div>
                       <div className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight mt-1">{portfolioData.debtPercent}%</div>
                       <div className="w-full bg-slate-100 h-2 rounded-full mt-2.5 overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full transition-all duration-700" style={{ width: `${portfolioData.debtPercent}%` }}></div>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                    <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm">
                       <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-4 sm:mb-6 flex items-center gap-2"><PieChart className="w-5 h-5 text-indigo-600"/> Top Fund Allocations</h3>
                       <div className="space-y-3">
                          {portfolioData.topFunds?.map((fund: string, i: number) => (
                             <div key={i} className="flex items-center justify-between p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-100 gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                   <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-[10px] font-black text-slate-500 shrink-0">{i+1}</div>
                                   <span className="text-xs sm:text-sm font-bold text-slate-700 truncate">{fund}</span>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                             </div>
                          ))}
                       </div>
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl relative overflow-hidden group">
                       <h3 className="text-lg sm:text-xl font-black text-white mb-4 sm:mb-6 flex items-center gap-2 relative z-10"><Rocket className="w-5 h-5 text-indigo-400"/> AI Rebalancing Plan</h3>
                       <div className="space-y-3 relative z-10">
                          {portfolioData.rebalancingPlan?.map((item: any, i: number) => (
                             <div key={i} className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-xl">
                                <div className="flex justify-between items-start mb-1.5 gap-2">
                                   <div className="min-w-0 flex-1">
                                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded mr-2 shrink-0 ${item.action === 'Sell' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>{item.action}</span>
                                      <span className="font-bold text-slate-100 text-xs sm:text-sm truncate">{item.fund}</span>
                                   </div>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed font-medium mt-1">{item.reason}</p>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
    </main>
  );
}
