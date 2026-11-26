'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { User as UserIcon, LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { useSidebar } from '@/context/SidebarContext';

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  onOpenSidebar?: () => void;
}

export default function DashboardHeader({ title, subtitle, badge, onOpenSidebar }: DashboardHeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const sidebar = useSidebar();

  const handleOpenSidebar = onOpenSidebar || sidebar.open;

  const handleSignOut = async () => {
    await logout();
  };

  return (
    <header className="bg-background/95 backdrop-blur-md border-b border-border px-3.5 sm:px-6 md:px-8 py-3 sm:py-4 md:py-4 flex items-center justify-between sticky top-0 z-30 transition-all min-h-[60px] sm:min-h-[68px]">
      <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
        {/* Mobile Hamburger Button - Guaranteed visible on screens < md */}
        <button 
          onClick={handleOpenSidebar}
          className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-foreground hover:bg-muted active:bg-muted/80 rounded-xl md:hidden transition-colors -ml-1 shrink-0"
          aria-label="Open sidebar menu"
        >
          <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base sm:text-lg md:text-2xl font-bold tracking-tight text-foreground truncate">
              {title}
            </h1>
            {badge && (
              <span className="inline-block bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider shrink-0">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] sm:text-xs md:text-sm text-muted-foreground font-medium truncate max-w-[220px] sm:max-w-sm md:max-w-md">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
        
        <div className="relative">
          <button 
            type="button"
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-muted active:bg-muted/80 transition-colors min-h-[44px]"
            onClick={() => setShowMenu(!showMenu)}
            aria-expanded={showMenu}
            aria-label="User account menu"
          >
            <div className="hidden md:block text-right">
              <div className="text-sm font-bold text-foreground truncate max-w-[140px]">
                {user?.displayName || user?.email?.split('@')[0]}
              </div>
              <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                Member
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground border border-border group-hover:border-primary/40 group-hover:bg-primary/10 transition-all shrink-0">
              <UserIcon className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
            </div>
          </button>

          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-30" 
                onClick={() => setShowMenu(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-2 w-52 max-w-[calc(100vw-2rem)] bg-card rounded-xl shadow-2xl border border-border py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2.5 border-b border-border/60">
                  <div className="text-xs text-muted-foreground font-medium">Signed in as</div>
                  <div className="text-sm font-bold text-foreground truncate">{user?.email || user?.username}</div>
                </div>
                <div className="sm:hidden px-4 py-2 border-b border-border/60 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Theme</span>
                  <ThemeToggle />
                </div>
                <button 
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-destructive/10 hover:text-destructive active:bg-destructive/20 transition-colors text-sm font-medium min-h-[44px]"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Log Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
