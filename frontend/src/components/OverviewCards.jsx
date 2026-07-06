import React from 'react';
import { TrendingUp, TrendingDown, PiggyBank, Wallet } from 'lucide-react';

export default function OverviewCards({ incomeTotal, expenseTotal, savingsTotal, budgetRemaining }) {
  const cards = [
    {
      title: 'Total Income',
      value: `$${incomeTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/10',
      label: 'All-time earnings'
    },
    {
      title: 'Total Expenses',
      value: `$${expenseTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: TrendingDown,
      color: 'from-rose-500 to-pink-600',
      shadow: 'shadow-rose-500/10',
      label: 'All-time spending'
    },
    {
      title: 'Total Savings',
      value: `$${savingsTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: PiggyBank,
      color: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/10',
      label: 'Goal savings'
    },
    {
      title: 'Remaining Budget',
      value: `$${budgetRemaining.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: Wallet,
      color: 'from-cyan-500 to-blue-600',
      shadow: 'shadow-cyan-500/10',
      label: 'For current month'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div 
            key={i} 
            className={`p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow-md ${card.shadow} flex items-center justify-between transition-all duration-300 hover:scale-[1.02]`}
          >
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{card.title}</p>
              <h3 className="text-2xl font-bold mt-2 text-slate-900 dark:text-slate-100">{card.value}</h3>
              <p className="text-[10px] text-slate-450 mt-1">{card.label}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white shadow-md`}>
              <Icon size={22} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
