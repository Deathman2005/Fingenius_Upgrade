'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { Check, Shield, Sparkles, ArrowRight, Loader2, User, CreditCard, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchApi } from '@/lib/api';
import DashboardHeader from '@/components/DashboardHeader';

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function BillingContent() {
  const { user, loading: authLoading, tier, refreshTier } = useAuth();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadRazorpayScript();
  }, []);

  const isPremium = tier === 'premium';

  const handleUpgrade = async () => {
    if (!user || isPremium) return;
    setIsProcessing(true);
    const toastId = toast.loading('Initiating secure Razorpay checkout...');

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay payment SDK. Please check your internet connection.');
      }

      const response = await fetchApi('/api/razorpay/checkout', {
        method: 'POST',
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || 'Failed to initiate checkout session');
      }

      toast.dismiss(toastId);

      // Handle Development Sandbox Simulation when Razorpay API credentials are not active
      if (data.isMock) {
        const confirmSim = window.confirm(
          "Development Mode Notice:\n\nRazorpay test credentials in backend/.env are currently not active on Razorpay's servers (401 Authentication Failed).\n\nWould you like to simulate a successful payment to test and unlock FinGenius Premium features?"
        );
        if (confirmSim) {
          const simToast = toast.loading('Simulating payment verification with server...');
          try {
            const verifyRes = await fetchApi('/api/razorpay/verify', {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: data.orderId,
                razorpay_payment_id: `pay_sim_${Date.now()}`,
                razorpay_signature: 'simulated_dev_signature',
              }),
            });
            const verifyData = await verifyRes.json();
            toast.dismiss(simToast);

            if (verifyRes.ok && verifyData.success) {
              await refreshTier();
              setShowSuccess(true);
              toast.success('Welcome to FinGenius Premium! 🎉 (Dev Simulation)');
            } else {
              toast.error(verifyData.error || 'Simulated verification failed');
            }
          } catch (simErr: any) {
            toast.dismiss(simToast);
            toast.error(simErr.message || 'Simulated verification failed');
          } finally {
            setIsProcessing(false);
          }
        } else {
          setIsProcessing(false);
        }
        return;
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: data.name || 'FinGenius',
        description: data.description || 'Monthly Premium Wealth Advisory',
        image: '/logo.png',
        order_id: data.orderId,
        handler: async function (paymentResponse: any) {
          const verifyToast = toast.loading('Verifying payment signature with bank...');
          try {
            const verifyRes = await fetchApi('/api/razorpay/verify', {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            toast.dismiss(verifyToast);

            if (verifyRes.ok && verifyData.success) {
              await refreshTier();
              setShowSuccess(true);
              toast.success('Welcome to FinGenius Premium! 🎉');
            } else {
              toast.error(verifyData.error || 'Payment signature verification failed.');
            }
          } catch (err: any) {
            toast.dismiss(verifyToast);
            toast.error(err.message || 'Verification failed. Please contact support.');
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: data.prefill?.name || user.displayName || user.username,
          email: data.prefill?.email || user.email || '',
        },
        theme: {
          color: '#4f46e5',
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          },
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.on('payment.failed', function (resp: any) {
        toast.error(`Payment failed: ${resp.error?.description || 'Transaction cancelled'}`);
        setIsProcessing(false);
      });
      razorpayInstance.open();
    } catch (err: any) {
      toast.error(err.message || 'Checkout failed', { id: toastId });
      setIsProcessing(false);
    }
  };

  if (authLoading || !user || !mounted) {
    return (
      <div className="flex w-full items-center justify-center min-h-[400px]">
        <div className="animate-pulse w-12 h-12 bg-indigo-200 rounded-full" />
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden font-sans relative w-full">
      <DashboardHeader title="Account Billing" subtitle="Manage your subscription and premium wealth tools." />

      <div className="p-3.5 sm:p-6 md:p-8 max-w-5xl mx-auto flex flex-col items-center pb-20 relative w-full">
        {/* Current Plan Overview Card */}
        <div className="w-full max-w-5xl mx-auto mb-6 sm:mb-8 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shrink-0">
              <User className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold text-slate-800 truncate">{user.email || user.username}</h2>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-xs sm:text-sm font-medium text-slate-500">Current Plan:</span>
                {isPremium ? (
                  <span className="bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-lg text-xs flex items-center gap-1">
                    <Check className="w-3 h-3" /> Premium Wealth
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-lg text-xs">Free Tier</span>
                )}
              </div>
            </div>
          </div>
          {isPremium && (
            <div className="flex items-center gap-2 text-emerald-600 font-medium bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-100 text-xs sm:text-sm self-stretch sm:self-auto justify-center">
              <Shield className="w-4 h-4 shrink-0" /> Your account is fully unlocked.
            </div>
          )}
        </div>

        {/* Demo Test Card Banner */}
        {!isPremium && (
          <div className="w-full max-w-5xl mx-auto mb-6 sm:mb-8 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-indigo-500/30 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 relative z-10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] sm:text-xs font-bold uppercase tracking-wider border border-indigo-500/30 mb-1">
                  <CreditCard className="w-3.5 h-3.5" /> Razorpay Demo Payment Card
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">Test Credentials for Demo Upgrade</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                  Use these credentials in the Razorpay checkout modal to test the premium upgrade flow:
                </p>
              </div>

              {/* Card Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 w-full lg:w-auto shrink-0">
                {/* Card Number */}
                <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Card Number</span>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="font-mono font-bold text-xs sm:text-sm tracking-wider text-white">4100 2800 0000 1007</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText("4100280000001007");
                        toast.success("Card number copied!");
                      }}
                      className="p-1 hover:bg-white/20 rounded text-slate-300 hover:text-white transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center"
                      title="Copy Card Number"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expiry */}
                <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Expiry Date</span>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="font-mono font-bold text-xs sm:text-sm tracking-wider text-white">12 / 26</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText("12/26");
                        toast.success("Expiry date copied!");
                      }}
                      className="p-1 hover:bg-white/20 rounded text-slate-300 hover:text-white transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center"
                      title="Copy Expiry Date"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* CVV */}
                <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between">
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">CVV</span>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="font-mono font-bold text-xs sm:text-sm tracking-wider text-white">123</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText("123");
                        toast.success("CVV copied!");
                      }}
                      className="p-1 hover:bg-white/20 rounded text-slate-300 hover:text-white transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center"
                      title="Copy CVV"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto w-full">
          <div
            className={`bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 border ${
              !isPremium ? 'border-slate-300 shadow-xl shadow-slate-200/50' : 'border-slate-200 shadow-sm opacity-70'
            } flex flex-col relative transition-all`}
          >
            <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Free Plan</h3>
            <div className="flex items-baseline gap-1 mb-6 sm:mb-8">
              <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">₹0</span>
              <span className="text-slate-500 font-medium text-sm">/forever</span>
            </div>
            <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10 flex-1 text-sm sm:text-base">
              <li className="flex items-center gap-3 text-slate-600 font-medium">
                <Check className="w-5 h-5 text-indigo-500 shrink-0" /> Expense tracking & Receipt OCR
              </li>
              <li className="flex items-center gap-3 text-slate-600 font-medium">
                <Check className="w-5 h-5 text-indigo-500 shrink-0" /> Basic AI Insights
              </li>
            </ul>
            <button
              disabled
              className="w-full py-3.5 sm:py-4 rounded-xl bg-slate-50 text-slate-400 font-bold border border-slate-200 cursor-not-allowed min-h-[44px] text-sm sm:text-base"
            >
              {isPremium ? 'Included' : 'Currently Active'}
            </button>
          </div>

          <div
            className={`rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 flex flex-col relative transition-all z-10 ${
              isPremium
                ? 'bg-white border border-slate-200 shadow-sm'
                : 'bg-gradient-to-b from-indigo-900 to-indigo-950 border border-indigo-700 shadow-2xl shadow-indigo-900/30'
            }`}
          >
            {isPremium && (
              <div className="absolute inset-0 bg-white/40 z-20 pointer-events-none rounded-2xl sm:rounded-3xl backdrop-blur-[1px]"></div>
            )}

            <h3 className={`text-xl sm:text-2xl font-bold mb-2 flex items-center gap-2 ${isPremium ? 'text-slate-800' : 'text-white'}`}>
              <Sparkles className={`w-5 h-5 sm:w-6 sm:h-6 ${isPremium ? 'text-indigo-400' : 'text-orange-400'}`} /> Premium Tier
            </h3>
            <div className="flex items-baseline gap-1 mb-6 sm:mb-8">
              <span className={`text-4xl sm:text-5xl font-extrabold ${isPremium ? 'text-slate-900' : 'text-white'}`}>₹199</span>
              <span className={`font-medium text-sm ${isPremium ? 'text-slate-500' : 'text-indigo-300'}`}>/month</span>
            </div>

            <ul className={`space-y-2.5 sm:space-y-3 mb-8 sm:mb-10 flex-1 relative text-xs sm:text-sm md:text-base ${isPremium ? 'text-slate-600' : 'text-indigo-100 z-10'}`}>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={isPremium ? 'text-slate-700' : 'text-indigo-100'}>Basic AI Insights & Dashboard</span>
              </li>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={isPremium ? 'text-slate-700' : 'text-indigo-100'}>Advanced Budgeting</span>
              </li>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={`font-bold ${isPremium ? 'text-slate-800' : 'text-white'}`}>FIRE Planner</span>
              </li>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={`font-bold ${isPremium ? 'text-slate-800' : 'text-white'}`}>Tax Wizard</span>
              </li>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={`font-bold ${isPremium ? 'text-slate-800' : 'text-white'}`}>Portfolio X-Ray</span>
              </li>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={`font-bold ${isPremium ? 'text-slate-800' : 'text-white'}`}>Couple&apos;s Planner</span>
              </li>
              <li className="flex items-center gap-3 font-medium">
                <Check className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isPremium ? 'text-emerald-500' : 'text-emerald-400'}`} />{' '}
                <span className={`font-bold ${isPremium ? 'text-slate-800' : 'text-white'}`}>Priority Support</span>
              </li>
            </ul>

            <button
              onClick={handleUpgrade}
              disabled={isProcessing || isPremium}
              className={`w-full relative z-30 py-3.5 sm:py-4 rounded-xl font-extrabold shadow-lg transition-all flex items-center justify-center gap-2 text-base sm:text-lg min-h-[48px] active:scale-95 ${
                isPremium
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-none cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-900 shadow-emerald-500/25 hover:scale-[1.02]'
              }`}
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
              ) : (
                <>
                  {isPremium ? 'Active Subscription' : 'Upgrade Now'} {!isPremium && <ArrowRight className="w-5 h-5" />}
                </>
              )}
            </button>

            {!isPremium && (
              <p className="text-[10px] sm:text-[11px] text-center text-indigo-200/80 mt-3 font-mono">
                Test Card: 4100 2800 0000 1007 | 12/26 | CVV 123
              </p>
            )}
          </div>
        </div>

        {/* Success Modal Overlay */}
        {showSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 max-w-xl w-full shadow-2xl border border-indigo-100 relative overflow-hidden animate-in zoom-in-95 duration-300 max-h-[92dvh] overflow-y-auto">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 via-teal-500 to-indigo-600" />

              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4 sm:mb-6 animate-bounce shrink-0">
                  <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600" />
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">Upgrade Successful!</h2>
                <p className="text-slate-600 text-sm sm:text-base mb-6 sm:mb-8 leading-relaxed">
                  Billing is complete and your premium features are now unlocked.
                </p>

                <div className="w-full bg-slate-50 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 text-left border border-slate-100">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
                    You now have access to:
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:text-sm">
                    <li className="flex items-center gap-2 text-slate-700 font-medium">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      FIRE Planner
                    </li>
                    <li className="flex items-center gap-2 text-slate-700 font-medium">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      Tax Wizard
                    </li>
                    <li className="flex items-center gap-2 text-slate-700 font-medium">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      Portfolio X-Ray
                    </li>
                    <li className="flex items-center gap-2 text-slate-700 font-medium">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      Couple&apos;s Planner
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setShowSuccess(false);
                    router.replace('/dashboard/billing');
                  }}
                  className="w-full py-3.5 sm:py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base sm:text-lg shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px] active:scale-95"
                >
                  Go to Dashboard <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={null}>
      <BillingContent />
    </Suspense>
  );
}
