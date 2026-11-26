'use client';

import { useState, useEffect } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function DashboardCharts({ transactions }: { transactions: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Prepare Pie Chart Data (Expenses by Category)
  const expenses = transactions.filter(t => t.type === 'expense');
  const categoryTotals = expenses.reduce((acc: any, t) => {
    const cat = t.category.toLowerCase();
    acc[cat] = (acc[cat] || 0) + Number(t.amount);
    return acc;
  }, {});
  
  const totalExpenseVal = Object.values(categoryTotals).reduce((sum: number, val: any) => sum + Number(val), 0);

  const pieData = Object.keys(categoryTotals).map((key, index) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: categoryTotals[key],
    percentage: totalExpenseVal > 0 ? Math.round((categoryTotals[key] / totalExpenseVal) * 100) : 0,
    color: COLORS[index % COLORS.length]
  })).sort((a, b) => b.value - a.value);

  // 2. Prepare Area Chart Data (Income vs Expense Trends over the last 6 months)
  const monthlyDataMap = transactions.reduce((acc: any, t) => {
     const date = new Date(t.date);
     const monthStr = date.toLocaleString('default', { month: 'short' });
     if (!acc[monthStr]) acc[monthStr] = { month: monthStr, income: 0, expense: 0, timestamp: date.getTime() };
     
     if (t.type === 'income') acc[monthStr].income += Number(t.amount);
     if (t.type === 'expense') acc[monthStr].expense += Number(t.amount);
     return acc;
  }, {});

  const trendData = Object.values(monthlyDataMap)
    .sort((a: any, b: any) => a.timestamp - b.timestamp)
    .slice(-6);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 relative z-10">
        <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border shadow-sm h-64 sm:h-80 animate-pulse bg-muted/30" />
        <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border shadow-sm h-64 sm:h-80 animate-pulse bg-muted/30" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 relative z-10 w-full">
      
      {/* Chart 1: Month-over-Month Income vs Expense */}
      <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border shadow-sm flex flex-col justify-between w-full overflow-hidden">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg md:text-xl font-bold text-foreground flex items-center gap-2">
            Savings Trends
          </h3>
          <span className="text-xs text-muted-foreground font-medium hidden sm:inline">Last 6 Months</span>
        </div>

        <div className="h-60 sm:h-72 w-full">
           {trendData.length > 0 ? (
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                   </linearGradient>
                   <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis 
                   dataKey="month" 
                   stroke="var(--muted-foreground)" 
                   fontSize={11} 
                   tickLine={false} 
                   axisLine={false} 
                 />
                 <YAxis 
                   stroke="var(--muted-foreground)" 
                   fontSize={10} 
                   tickLine={false} 
                   axisLine={false} 
                   tickFormatter={(value) => value >= 1000 ? `₹${(value/1000).toFixed(0)}k` : `₹${value}`} 
                 />
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                 <Tooltip 
                   formatter={(value: any) => `₹${Number(value).toLocaleString()}`}
                   contentStyle={{ 
                     backgroundColor: 'var(--card)', 
                     borderColor: 'var(--border)', 
                     borderRadius: '12px', 
                     color: 'var(--foreground)',
                     boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                     fontSize: '12px'
                   }}
                   itemStyle={{ color: 'var(--foreground)' }}
                 />
                 <Legend 
                   iconType="circle" 
                   wrapperStyle={{ fontSize: '12px', paddingTop: '8px', color: 'var(--foreground)' }} 
                 />
                 <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIncome)" />
                 <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorExpense)" />
               </AreaChart>
             </ResponsiveContainer>
           ) : (
             <div className="flex h-full items-center justify-center text-muted-foreground text-xs sm:text-sm">
               Add transactions to see trends
             </div>
           )}
        </div>
      </div>

      {/* Chart 2: Category Breakdown Pie Chart */}
      <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border shadow-sm flex flex-col justify-between w-full overflow-hidden">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg md:text-xl font-bold text-foreground">
            Expense Breakdown
          </h3>
          <span className="text-xs text-muted-foreground font-medium hidden sm:inline">By Category</span>
        </div>

        <div className="h-56 sm:h-64 w-full flex items-center justify-center relative">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                   formatter={(value: any) => `₹${Number(value).toLocaleString()}`}
                   contentStyle={{ 
                     backgroundColor: 'var(--card)', 
                     borderColor: 'var(--border)', 
                     borderRadius: '12px', 
                     color: 'var(--foreground)',
                     boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                     fontSize: '12px'
                   }}
                   itemStyle={{ color: 'var(--foreground)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
             <div className="text-muted-foreground text-xs sm:text-sm text-center">
               Add expenses to view breakdown
             </div>
          )}
        </div>

        {/* Responsive Category Legend Pills */}
        {pieData.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-3 justify-center max-h-24 overflow-y-auto">
            {pieData.slice(0, 6).map((item) => (
              <div 
                key={item.name} 
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-[11px] sm:text-xs font-medium text-foreground"
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate max-w-[80px] sm:max-w-[100px]">{item.name}</span>
                <span className="text-muted-foreground font-bold">({item.percentage}%)</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
