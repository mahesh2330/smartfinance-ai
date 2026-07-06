import React from 'react';
import { ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

export default function RecentTransactions({ transactions }) {
  // transactions should be an array of both income and expense items
  // sorted by date desc, limited to 5
  const latest = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Recent Activity</h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {latest.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-450 py-8">
            No transactions recorded yet.
          </div>
        ) : (
          latest.map((tx, idx) => {
            const isExpense = tx.is_duplicate !== undefined; // Only expenses have is_duplicate field
            const dateStr = new Date(tx.date).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric'
            });

            return (
              <div 
                key={idx} 
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100/50 dark:border-slate-800/30 hover:border-slate-200 dark:hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    isExpense 
                      ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/30 dark:text-rose-450' 
                      : 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/30 dark:text-emerald-450'
                  }`}>
                    {isExpense ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-250 truncate max-w-[140px]">
                        {tx.description || tx.source || 'Transaction'}
                      </p>
                      {isExpense && tx.is_duplicate && (
                        <span 
                          className="bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 p-0.5 rounded"
                          title="Duplicate transaction flagged by AI"
                        >
                          <Sparkles size={10} />
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-450">{tx.category} • {dateStr}</span>
                  </div>
                </div>
                <div className={`text-xs font-bold ${
                  isExpense ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}>
                  {isExpense ? '-' : '+'}${tx.amount.toFixed(2)}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
