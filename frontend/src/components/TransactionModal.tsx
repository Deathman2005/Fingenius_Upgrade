'use client';

import { useState, useEffect } from 'react';
import { addTransaction, updateTransaction, getBudgetByCategory, getTransactions } from '@/lib/db';
import { X, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function TransactionModal({ isOpen, onClose, onSuccess, initialData }: any) {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setAmount(initialData.amount !== undefined ? String(initialData.amount) : '');
        setCategory(initialData.category || initialData.vendor || '');
        if (initialData.date) setDate(initialData.date);
        setType(initialData.type || 'expense');
        setPaymentMethod(initialData.payment_method || 'credit_card');
        setIsRecurring(initialData.is_recurring || false);
        setEditingId(initialData.id || null);
      } else {
        setAmount('');
        setCategory('');
        setPaymentMethod('credit_card');
        setDate(new Date().toISOString().split('T')[0]);
        setType('expense');
        setIsRecurring(false);
        setEditingId(null);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error('Please enter a valid positive amount');
      setLoading(false);
      return;
    }

    const payload = {
      amount: parsedAmount,
      type,
      category: category.trim(),
      payment_method: paymentMethod,
      date,
      is_recurring: isRecurring
    };

    try {
      if (editingId) {
        await updateTransaction(user.uid, editingId, payload);
      } else {
        await addTransaction(user.uid, payload);
      }

      toast.success(editingId ? 'Transaction updated!' : 'Transaction saved!');
       
      if (type === 'expense') {
        const bData: any = await getBudgetByCategory(user.uid, category);
        if (bData) {
          const startOfMonth = new Date(); 
          startOfMonth.setDate(1);
          startOfMonth.setHours(0,0,0,0);
          
          const transactions = await getTransactions(user.uid);
          const currentMonthTransactions = transactions.filter(t => 
            new Date(t.date) >= startOfMonth && 
            t.type === 'expense' && 
            t.category?.toLowerCase() === category.toLowerCase()
          );

          const total = currentMonthTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
          if (total > bData.limit_amount) {
            toast.error(`Warning: Exceeded ${category} budget of ₹${bData.limit_amount}!`, { duration: 5000 });
          } else if (total > bData.limit_amount * 0.8) {
            toast.error(`Heads up: Used over 80% of ${category} budget!`, { duration: 5000, icon: '⚠️' });
          }
        }
      }

      setAmount('');
      setCategory('');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        className="bg-card text-card-foreground rounded-2xl w-full max-w-md shadow-2xl border border-border flex flex-col max-h-[92dvh] animate-in fade-in zoom-in-95 duration-150 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border shrink-0">
          <h3 className="font-bold text-base sm:text-lg text-foreground">
            {editingId ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button 
            onClick={onClose} 
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5"/>
          </button>
        </div>
        
        {/* Form Body - Scrollable on small screens */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain flex-1">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5">Type</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button 
                type="button" 
                onClick={() => setType('expense')} 
                className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[44px] ${
                  type === 'expense' 
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 font-black' 
                    : 'bg-muted text-muted-foreground border border-transparent hover:text-foreground'
                }`}
              >
                Expense
              </button>
              <button 
                type="button" 
                onClick={() => setType('income')} 
                className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[44px] ${
                  type === 'income' 
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-black' 
                    : 'bg-muted text-muted-foreground border border-transparent hover:text-foreground'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5">Amount (₹)</label>
            <input 
              type="number" 
              step="0.01" 
              required 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              className="block w-full px-3.5 py-3 bg-background border border-input rounded-xl text-base sm:text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors min-h-[44px]" 
              placeholder="0.00" 
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5">Category</label>
            <input 
              type="text" 
              required 
              value={category} 
              onChange={e => setCategory(e.target.value)} 
              className="block w-full px-3.5 py-3 bg-background border border-input rounded-xl text-base sm:text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors min-h-[44px]" 
              placeholder="E.g., Food, Salary, Rent, Shopping" 
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5">Payment Method</label>
            <select 
              value={paymentMethod} 
              onChange={e => setPaymentMethod(e.target.value)} 
              className="block w-full px-3.5 py-3 bg-background border border-input rounded-xl text-base sm:text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors min-h-[44px]"
            >
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="upi">UPI / Digital</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-foreground mb-1.5">Date</label>
            <input 
              type="date" 
              required 
              value={date} 
              onChange={e => setDate(e.target.value)} 
              className="block w-full px-3.5 py-3 bg-background border border-input rounded-xl text-base sm:text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors min-h-[44px]" 
            />
          </div>

          <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-xl cursor-pointer hover:bg-muted transition-colors min-h-[44px]">
            <input 
              type="checkbox" 
              checked={isRecurring} 
              onChange={e => setIsRecurring(e.target.checked)} 
              className="w-5 h-5 rounded border-border text-primary focus:ring-primary accent-primary shrink-0" 
            />
            <span className="text-xs sm:text-sm font-medium text-foreground">Mark as recurring subscription / bill</span>
          </label>

          <div className="pt-2">
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-all flex justify-center items-center gap-2 shadow-lg shadow-primary/20 min-h-[44px] text-sm sm:text-base active:scale-95 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>{loading ? 'Saving...' : editingId ? 'Update Transaction' : 'Save Transaction'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
