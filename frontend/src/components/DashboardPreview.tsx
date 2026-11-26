'use client';

import { motion } from 'framer-motion';
import { TrendingUp, PieChart, Activity, Shield, Sparkles, DollarSign } from 'lucide-react';

export default function DashboardPreview() {
  return (
    <section className="relative py-8 sm:py-12 px-3 sm:px-6 lg:px-8 -mt-10 sm:-mt-20 z-20 w-full overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative group bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-2xl shadow-indigo-500/10 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row h-full">
            {/* Sidebar Mockup (Hidden on mobile/tablet) */}
            <div className="hidden lg:flex w-20 flex-col items-center py-8 gap-8 border-r border-slate-100 shrink-0">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              {[Activity, PieChart, TrendingUp, Shield].map((Icon, i) => (
                <Icon key={i} className={`w-5 h-5 ${i === 0 ? 'text-indigo-600' : 'text-slate-300'}`} />
              ))}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-5 sm:p-8 lg:p-10 min-w-0">
              <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-800">Wealth Dashboard</h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">Hello, Alex! Your portfolio is hitting new highs.</p>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 self-stretch sm:self-auto justify-between sm:justify-start">
                    <div className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] sm:text-xs font-bold border border-indigo-100 uppercase tracking-wider">Premium Member</div>
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 border border-slate-200 shrink-0" />
                </div>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-6 mb-6 sm:mb-8">
                 {[
                   { label: 'Total Net Worth', value: '₹12,45,200', change: '+₹42,000', icon: <DollarSign className="w-4 h-4"/>, color: 'indigo' },
                   { label: 'AI Wealth Score', value: '94/100', change: 'Top 1% elite', icon: <Sparkles className="w-4 h-4"/>, color: 'purple' },
                   { label: 'Est. Retirement', value: '8 Years', change: 'FIRE track', icon: <TrendingUp className="w-4 h-4"/>, color: 'emerald' },
                 ].map((stat, i) => (
                   <motion.div 
                     key={i}
                     initial={{ opacity: 0, scale: 0.95 }}
                     whileInView={{ opacity: 1, scale: 1 }}
                     transition={{ delay: 0.1 + i * 0.1 }}
                     className="bg-slate-50 border border-slate-100 rounded-xl sm:rounded-2xl p-4 sm:p-5 hover:shadow-md transition-all"
                   >
                      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center mb-3 ${stat.color === 'indigo' ? 'bg-indigo-100 text-indigo-600' : stat.color === 'purple' ? 'bg-purple-100 text-purple-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        {stat.icon}
                      </div>
                      <p className="text-xs font-bold text-slate-400 mb-0.5">{stat.label}</p>
                      <p className="text-xl sm:text-2xl font-black text-slate-800 mb-1.5">{stat.value}</p>
                      <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md ${stat.color === 'indigo' ? 'bg-indigo-50 text-indigo-500' : stat.color === 'purple' ? 'bg-purple-50 text-purple-500' : 'bg-emerald-50 text-emerald-500'}`}>
                        {stat.change}
                      </span>
                   </motion.div>
                 ))}
              </div>

              {/* Mock Chart Area */}
              <div className="bg-slate-900/5 border border-slate-100 rounded-2xl p-4 sm:p-6 relative overflow-hidden h-56 sm:h-72">
                 <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                       <h4 className="font-bold text-xs sm:text-sm text-slate-700 flex items-center gap-1.5"><Activity className="w-4 h-4 text-indigo-500"/> Financial Roadmap</h4>
                       <div className="flex gap-1 sm:gap-2">
                          {['1W', '1M', '1Y', 'ALL'].map((t, i) => (
                            <span key={i} className={`text-[10px] font-black px-2 py-1 rounded-md ${i === 2 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-200 transition-colors cursor-pointer'}`}>{t}</span>
                          ))}
                       </div>
                    </div>
                    
                    {/* Abstract SVG Chart Drawing */}
                    <svg viewBox="0 0 800 300" className="w-full h-32 sm:h-44 drop-shadow-md overflow-visible">
                       <motion.path 
                         initial={{ pathLength: 0 }}
                         whileInView={{ pathLength: 1 }}
                         transition={{ duration: 1.5, ease: "easeInOut" }}
                         d="M0,250 C100,240 150,220 200,180 C250,140 300,150 350,120 C400,90 450,110 500,80 C550,50 600,60 700,30 L800,20" 
                         fill="none" 
                         stroke="url(#previewGradient)" 
                         strokeWidth="7" 
                         strokeLinecap="round" 
                       />
                       <defs>
                          <linearGradient id="previewGradient" x1="0" y1="0" x2="1" y2="0">
                             <stop offset="0%" stopColor="#4f46e5" />
                             <stop offset="100%" stopColor="#8b5cf6" />
                          </linearGradient>
                       </defs>
                    </svg>
                 </div>
              </div>
            </div>

            {/* AI Assistant Peek */}
            <div className="lg:w-80 bg-slate-50 p-6 sm:p-8 flex flex-col items-center justify-center border-t lg:border-t-0 lg:border-l border-slate-100 shrink-0">
               <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-md flex items-center justify-center mb-4 border border-indigo-50">
                  <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-600 animate-pulse" />
               </div>
               <h4 className="text-base sm:text-lg font-bold text-slate-800 mb-1 text-center">AI Advisor</h4>
               <p className="text-xs sm:text-sm text-slate-500 font-medium text-center leading-relaxed">
                  "Based on your current SIP and tax bracket, moving ₹1.5L to NPS (80CCD) accelerates retirement by 6 months."
               </p>
               <button className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/20 active:scale-95 transition-all min-h-[40px]">
                 Connect Advisor
               </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
