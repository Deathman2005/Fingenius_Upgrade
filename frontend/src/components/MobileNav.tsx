'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { ThemeToggle } from './ThemeToggle';

export function MobileNavButton({ isOpen, onClick }: { isOpen: boolean, onClick: () => void }) {
  return (
    <div className="md:hidden flex items-center gap-1.5">
      <ThemeToggle />
      <button 
        onClick={onClick}
        className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-muted-foreground hover:text-primary active:scale-95 transition-colors rounded-xl"
        aria-label="Toggle navigation menu"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
    </div>
  );
}

export function MobileNavDrawer({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const router = useRouter();

  // Prevent background scrolling when open
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [isOpen]);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'About', href: '#about' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-[300px] h-[100dvh] bg-background border-l border-border shadow-2xl z-10 flex flex-col p-6 sm:p-8 overflow-y-auto overscroll-contain pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
          >
            <div className="flex items-center justify-between mb-8 sm:mb-12 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center border border-border/50">
                  <img src="/logo.png" alt="FinGenius Logo" className="w-full h-full object-contain" />
                </div>
                <span className="font-bold text-lg text-foreground">FinGenius</span>
              </div>
              <button 
                onClick={onClose} 
                className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground rounded-xl transition-colors"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex flex-col gap-2 flex-1">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={onClose}
                  className="text-base font-bold text-muted-foreground hover:text-primary transition-colors py-3 px-3 rounded-xl hover:bg-muted min-h-[44px] flex items-center"
                >
                  {link.name}
                </a>
              ))}
              <div className="flex items-center justify-between py-3 px-3 border-t border-border mt-2">
                <span className="text-sm font-medium text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
            </nav>

            <div className="mt-auto pt-6 border-t border-border flex flex-col gap-3 shrink-0">
              <button 
                onClick={() => { router.push('/login'); onClose(); }}
                className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all min-h-[44px]"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
