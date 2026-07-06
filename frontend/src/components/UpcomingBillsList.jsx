import React from 'react';
import { Calendar, CheckCircle } from 'lucide-react';
import { api } from '../utils/api';

export default function UpcomingBillsList({ bills, onBillPaid }) {
  const unpaid = bills
    .filter(b => !b.is_paid)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 5);

  const handlePay = async (id) => {
    try {
      await api.bills.pay(id);
      if (onBillPaid) onBillPaid();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow flex flex-col h-full">
      <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">Upcoming Bills</h3>
      
      <div className="flex-1 overflow-y-auto space-y-3">
        {unpaid.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-450 py-8">
            All clear! No upcoming unpaid bills.
          </div>
        ) : (
          unpaid.map((bill, idx) => {
            const dateStr = new Date(bill.due_date).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric'
            });

            return (
              <div 
                key={idx} 
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100/50 dark:border-slate-800/30 transition hover:border-slate-200 dark:hover:border-slate-700"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-500 dark:bg-blue-950/30 dark:text-blue-450 flex items-center justify-center">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-850 dark:text-slate-200 truncate max-w-[130px]">{bill.name}</p>
                    <span className="text-[10px] text-slate-450">Due: {dateStr} • {bill.recurrence}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">${bill.amount.toFixed(2)}</span>
                  <button
                    onClick={() => handlePay(bill.id)}
                    className="p-1 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
                    title="Mark as Paid"
                  >
                    <CheckCircle size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
