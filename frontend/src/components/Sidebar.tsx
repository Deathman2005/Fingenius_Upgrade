'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Home, 
  PieChart, 
  Activity, 
  Sparkles, 
  Rocket, 
  FileText, 
  LayoutDashboard, 
  User, 
  CreditCard, 
  Lock, 
  X 
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import Link from 'next/link';
import { useSidebar } from '@/context/SidebarContext';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen: propIsOpen, onClose: propOnClose }: SidebarProps) {
  const sidebarContext = useSidebar();
  const isOpen = propIsOpen !== undefined ? propIsOpen : sidebarContext.isOpen;
  const handleClose = propOnClose !== undefined ? propOnClose : sidebarContext.close;

  const { tier } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Budgets', href: '/dashboard/budgets', icon: PieChart },
    { name: 'Subscriptions', href: '/dashboard/subscriptions', icon: Activity },
  ];

  const premiumItems = [
    { name: 'AI Coach', href: '/dashboard/coach', icon: Sparkles },
    { name: 'FIRE Planner', href: '/dashboard/fire', icon: Rocket },
    { name: 'Tax Wizard', href: '/dashboard/tax', icon: FileText },
    { name: 'Portfolio X-Ray', href: '/dashboard/portfolio', icon: LayoutDashboard },
    { name: 'Wealth Profile', href: '/dashboard/profile', icon: User },
  ];

  const isPremium = tier === 'premium';

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-card border-r border-border flex flex-col z-50 
        transition-transform duration-300 ease-in-out transform md:relative md:translate-x-0 md:flex md:z-auto md:w-64 md:max-w-none
        h-[100dvh] max-h-[100dvh] shadow-2xl md:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Header / Brand */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shrink-0 border border-border/50">
              <img src="/logo.png" alt="FinGenius Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-lg sm:text-xl tracking-tight text-foreground truncate">FinGenius</span>
          </div>
          
          {/* Mobile Explicit Close Button */}
          <button
            onClick={handleClose}
            className="md:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl transition-colors"
            aria-label="Close navigation sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Navigation Links */}
        <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto overscroll-contain">
          <div className="pb-2 px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Core Tools
          </div>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name}
                href={item.href} 
                onClick={handleClose}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-colors font-medium text-sm min-h-[44px] ${
                  isActive 
                    ? 'bg-primary/10 text-primary font-semibold shadow-sm' 
                    : 'text-muted-foreground hover:bg-muted hover:text-primary active:bg-muted/80'
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}

          <div className="pt-5 pb-2 px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center justify-between">
            <span>Premium Wealth</span>
            {!isPremium && <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />}
          </div>
          {premiumItems.map((item) => {
            const isLocked = !isPremium;
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name}
                href={isLocked ? "/dashboard/billing" : item.href} 
                onClick={handleClose}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-colors font-medium text-sm min-h-[44px] ${
                  isLocked 
                    ? 'text-muted-foreground/60 hover:bg-muted/60 active:bg-muted' 
                    : isActive 
                    ? 'bg-primary/10 text-primary font-semibold shadow-sm' 
                    : 'text-muted-foreground hover:bg-muted hover:text-primary active:bg-muted/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <item.icon className={`w-5 h-5 shrink-0 ${isLocked ? 'text-muted-foreground/40' : isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="truncate">{item.name}</span>
                </div>
                {isLocked && <Lock className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0 ml-2" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer Area with Billing & Appearance */}
        <div className="p-3 sm:p-4 border-t border-border space-y-2 shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
          <div className="flex items-center justify-between px-3.5 py-2 text-sm text-muted-foreground font-medium md:hidden">
            <span>Appearance</span>
            <ThemeToggle />
          </div>
          <Link 
            href="/dashboard/billing" 
            onClick={handleClose} 
            className={`flex items-center gap-3 px-3.5 py-3 rounded-xl transition-colors font-medium text-sm min-h-[44px] ${
              pathname === '/dashboard/billing' 
                ? 'bg-primary/10 text-primary font-semibold shadow-sm' 
                : 'text-muted-foreground hover:bg-muted hover:text-primary active:bg-muted/80'
            }`}
          >
            <CreditCard className="w-5 h-5 shrink-0" />
            <span className="truncate">Billing & Plans</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
