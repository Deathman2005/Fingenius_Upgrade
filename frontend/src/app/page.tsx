'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sparkles, TrendingUp, BrainCircuit, ShieldCheck, Zap, ArrowRight, Check, Star, Users, Briefcase, BarChart3, PieChart } from 'lucide-react';
import { Suspense, useState } from 'react';
import DashboardPreview from '@/components/DashboardPreview';
import { MobileNavButton, MobileNavDrawer } from '@/components/MobileNav';
import FAQ from '@/components/FAQ';
import About from '@/components/About';

import { ThemeToggle } from '@/components/ThemeToggle';

function HomeContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      
      {/* Premium Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden flex items-center justify-center border border-border/50">
              <img src="/logo.png" alt="FinGenius Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-foreground">FinGenius</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="#about" className="hover:text-primary transition-colors">About</a>
            <a href="#faq" className="hover:text-primary transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              <button 
                onClick={() => router.push('/login')}
                className="px-4 py-2 text-sm font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                Sign In
              </button>
              <button 
                onClick={() => router.push('/login')}
                className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95"
              >
                Sign Up
              </button>
            </div>
            <MobileNavButton 
              isOpen={isMobileNavOpen} 
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)} 
            />
          </div>
        </div>
      </nav>

      <main className="w-full overflow-x-hidden">
        {/* Hero Section */}
        <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-48 lg:pb-32 overflow-hidden">
          {/* Animated Background Elements */}
          <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
            <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-primary/10 blur-[120px] animate-pulse" />
            <div className="absolute top-[40%] left-[70%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
            
            <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight text-foreground mb-4 sm:mb-8 leading-[1.15]">
              Manage Wealth with <br className="hidden sm:block" />
              <span className="text-primary">
                Artificial Intelligence.
              </span>
            </h1>
            
            <p className="text-sm sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-12 font-medium leading-relaxed px-2">
              FinGenius is your elite AI wealth mentor. Optimize taxes, plan your early retirement, and scan portfolios for hidden risks—all in one premium platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4 max-w-sm sm:max-w-none mx-auto">
              <button 
                onClick={() => router.push('/login')}
                className="w-full sm:w-auto bg-primary text-primary-foreground px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl font-bold text-base sm:text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/30 flex items-center justify-center gap-2 group min-h-[48px] active:scale-95"
              >
                Get Started Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            </div>
          </div>
        </section>
        <DashboardPreview />

        {/* Features Section */}
        <section id="features" className="py-16 sm:py-24 bg-background border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold text-foreground mb-3 sm:mb-4">Sophisticated Tools for Modern Finance</h2>
              <p className="text-sm sm:text-lg text-muted-foreground font-medium">Built with cutting-edge AI to give you the upper hand.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {[
                {
                  title: "Smart AI Insights",
                  desc: "Our LLM-powered engine analyzes your spending patterns to spot savings opportunities you didn't know existed.",
                  icon: <BrainCircuit />,
                  color: "bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400"
                },
                {
                  title: "FIRE Roadmap",
                  desc: "Calculate exactly when you can retire early with our sophisticated Financial Independence (FIRE) calculator.",
                  icon: <TrendingUp />,
                  color: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400"
                },
                {
                  title: "Tax Wizard",
                  desc: "Scan your Form 16 or salary slips to instantly compare Old vs New tax regimes and maximize deductions.",
                  icon: <BarChart3 />,
                  color: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                }
              ].map((f, i) => (
                <div key={i} className="p-6 sm:p-8 rounded-2xl bg-card border border-border hover:shadow-xl transition-all group">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mb-4 sm:mb-6 shadow-sm ${f.color} group-hover:scale-110 transition-transform`}>
                    {f.icon}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2 sm:mb-3">{f.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-medium text-xs sm:text-sm">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 sm:py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <span className="text-primary font-bold text-xs sm:text-sm tracking-widest uppercase mb-2 sm:mb-4 block">Transparent Pricing</span>
              <h2 className="text-3xl sm:text-4xl lg:text-6xl font-black text-foreground mb-4 sm:mb-6">Choose Your Path to Freedom</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
              {/* Free Tier */}
              <div className="bg-card rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 border border-border shadow-xl flex flex-col relative overflow-hidden group">
                <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">Essential</h3>
                <div className="flex items-baseline gap-1 mb-6 sm:mb-8">
                  <span className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground">₹0</span>
                  <span className="text-muted-foreground font-bold text-sm">/forever</span>
                </div>
                <ul className="space-y-3.5 sm:space-y-5 mb-8 sm:mb-12 flex-1 relative z-10 text-xs sm:text-sm md:text-base">
                  <li className="flex items-center gap-3 text-muted-foreground font-bold"><Check className="w-5 h-5 text-primary shrink-0"/> Core Expense Tracking</li>
                  <li className="flex items-center gap-3 text-muted-foreground font-bold"><Check className="w-5 h-5 text-primary shrink-0"/> Basic AI Insights</li>
                  <li className="flex items-center gap-3 text-muted-foreground font-medium line-through decoration-muted">Advanced AI Wealth Tools</li>
                </ul>
                <button 
                  onClick={() => router.push('/login')}
                  className="w-full py-4 rounded-xl bg-muted text-foreground font-black text-base sm:text-lg hover:bg-muted/80 active:scale-95 transition-all min-h-[48px]"
                >
                  Get Started
                </button>
              </div>

              {/* Premium Tier */}
              <div className="bg-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-700 shadow-2xl flex flex-col relative overflow-hidden group md:scale-105">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent pointer-events-none" />
                
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest rounded-full w-fit mb-4 sm:mb-6">
                  Recommended
                </div>
                
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">Premium Wealth</h3>
                <div className="flex items-baseline gap-1 mb-6 sm:mb-8">
                  <span className="text-4xl sm:text-5xl lg:text-6xl font-black text-white">₹199</span>
                  <span className="text-indigo-300 font-bold text-sm">/month</span>
                </div>
                <ul className="space-y-3.5 sm:space-y-5 mb-8 sm:mb-12 flex-1 relative z-10 text-xs sm:text-sm md:text-base">
                  <li className="flex items-center gap-3 text-white font-bold"><Check className="w-5 h-5 text-emerald-400 shrink-0"/> Tax Wizard (Regime Tool)</li>
                  <li className="flex items-center gap-3 text-white font-bold"><Check className="w-5 h-5 text-emerald-400 shrink-0"/> FIRE Retirement Planner</li>
                  <li className="flex items-center gap-3 text-white font-bold"><Check className="w-5 h-5 text-emerald-400 shrink-0"/> Portfolio X-Ray Scan</li>
                  <li className="flex items-center gap-3 text-white font-bold"><Check className="w-5 h-5 text-emerald-400 shrink-0"/> AI Wealth Assistant</li>
                </ul>
                <button 
                  onClick={() => router.push('/login')}
                  className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-black text-base sm:text-lg hover:bg-primary/90 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/30 relative z-20 min-h-[48px]"
                >
                  Unlock Everything
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <About />

        {/* FAQ Section */}
        <FAQ />

        {/* Premium Multi-Column Footer */}
        <footer className="py-16 sm:py-24 bg-background border-t border-border relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 sm:gap-12 lg:gap-8 mb-12 sm:mb-20">
              {/* Brand Column */}
              <div className="col-span-1 sm:col-span-2 lg:col-span-2 space-y-4 sm:space-y-6">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center border border-border/50">
                    <img src="/logo.png" alt="FinGenius Logo" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xl sm:text-2xl font-black tracking-tighter text-foreground">FinGenius</span>
                </div>
                <p className="text-muted-foreground font-medium text-xs sm:text-sm max-w-sm leading-relaxed">
                  FinGenius is an elite AI personal finance mentor helping you track wealth, optimize taxes, and plan for early retirement with precision.
                </p>
              </div>

              {/* Product Links */}
              <div className="space-y-4">
                <h4 className="text-xs sm:text-sm font-black text-foreground uppercase tracking-widest">Product</h4>
                <ul className="space-y-2.5 text-xs sm:text-sm">
                  <li><a href="#features" className="text-muted-foreground font-bold hover:text-primary transition-colors">AI Coach</a></li>
                  <li><a href="#features" className="text-muted-foreground font-bold hover:text-primary transition-colors">Tax Wizard</a></li>
                  <li><a href="#features" className="text-muted-foreground font-bold hover:text-primary transition-colors">Retirement</a></li>
                  <li><a href="#features" className="text-muted-foreground font-bold hover:text-primary transition-colors">Portfolio X-Ray</a></li>
                  <li><a href="#pricing" className="text-muted-foreground font-bold hover:text-primary transition-colors">Pricing</a></li>
                </ul>
              </div>

              {/* Company Links */}
              <div className="space-y-4">
                <h4 className="text-xs sm:text-sm font-black text-foreground uppercase tracking-widest">Company</h4>
                <ul className="space-y-2.5 text-xs sm:text-sm">
                  <li><a href="#about" className="text-muted-foreground font-bold hover:text-primary transition-colors">Our Story</a></li>
                  <li><a href="#faq" className="text-muted-foreground font-bold hover:text-primary transition-colors">FAQ</a></li>
                  <li><a href="https://entrextlabs.substack.com/subscribe" target="_blank" rel="noopener noreferrer" className="text-muted-foreground font-bold hover:text-primary transition-colors">Newsletter</a></li>
                </ul>
              </div>

              {/* Help & Legal */}
              <div className="space-y-4">
                <h4 className="text-xs sm:text-sm font-black text-foreground uppercase tracking-widest">Resources</h4>
                <ul className="space-y-2.5 text-xs sm:text-sm">
                  <li><a href="#faq" className="text-muted-foreground font-bold hover:text-primary transition-colors">Help Center</a></li>
                  <li><a href="#" className="text-muted-foreground font-bold hover:text-primary transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="text-muted-foreground font-bold hover:text-primary transition-colors">Terms of Service</a></li>
                </ul>
              </div>
            </div>

            <div className="pt-8 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-muted-foreground text-xs sm:text-sm font-medium text-center md:text-left">
                © {new Date().getFullYear()} FinGenius. Built by Entrext Labs. All rights reserved.
              </p>
              <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                <a href="#" className="hover:text-foreground">Cookies</a>
                <a href="#" className="hover:text-foreground">Security</a>
                <a href="#" className="hover:text-foreground">Status</a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      <MobileNavDrawer 
        isOpen={isMobileNavOpen} 
        onClose={() => setIsMobileNavOpen(false)} 
      />
    </div>
  );
}


export default function Home() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}
