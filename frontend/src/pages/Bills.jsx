import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Calendar, Plus, CheckCircle, Trash2, ShieldAlert } from 'lucide-react';

export default function Bills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [recurrence, setRecurrence] = useState('Monthly');

  const fetchData = async () => {
    setLoading(true);
    try {
      const list = await api.bills.list();
      setBills(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBill = async (e) => {
    e.preventDefault();
    if (!name || !amount || !dueDate) return;
    try {
      await api.bills.create({
        name,
        amount: parseFloat(amount),
        due_date: dueDate,
        recurrence
      });
      // reset
      setName('');
      setAmount('');
      setDueDate('');
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to create bill tracker');
    }
  };

  const handlePayBill = async (id) => {
    try {
      await api.bills.pay(id);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to pay bill');
    }
  };

  const handleDeleteBill = async (id) => {
    if (!window.confirm("Remove this bill entry?")) return;
    try {
      await api.bills.delete(id);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete bill');
    }
  };

  // Group into Paid & Unpaid
  const unpaid = bills.filter(b => !b.is_paid).sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
  const paid = bills.filter(b => b.is_paid).sort((a, b) => new Date(b.due_date) - new Date(b.due_date));

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Bills & Recurring Reminders</h2>
        <p className="text-xs text-slate-400 mt-1">Map upcoming utility invoices and trigger notification alarms.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Setup card */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">Add Bill Reminder</h3>
            <form onSubmit={handleCreateBill} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Bill Vendor / Name</label>
                <input required type="text" placeholder="e.g. Electric Grid Co." value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Amount Due ($)</label>
                <input required type="number" step="0.01" placeholder="e.g. 120.00" value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Due Date</label>
                <input required type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Recurrence</label>
                <select value={recurrence} onChange={e => setRecurrence(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none">
                  <option value="Once">Once</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <button type="submit" className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow shadow-blue-500/10 transition">
                <Plus size={14} />
                <span>Save Reminder</span>
              </button>
            </form>
          </div>
        </div>

        {/* List of Bills cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Unpaid section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
              <span>Unpaid Invoices</span>
              {unpaid.length > 0 && (
                <span className="text-[10px] font-bold bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 px-2 py-0.5 rounded-full">{unpaid.length} active</span>
              )}
            </h3>

            {loading ? (
              <div className="text-center py-8 text-xs text-slate-400">Syncing database entries...</div>
            ) : unpaid.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">All invoices cleared. Good job!</div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {unpaid.map((bill) => {
                  const daysLeft = Math.ceil((new Date(bill.due_date) - new Date()) / (1000 * 60 * 60 * 24));
                  const isUrgent = daysLeft <= 3;
                  
                  return (
                    <div key={bill.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isUrgent 
                            ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-rose-450' 
                            : 'bg-blue-50 text-blue-500 dark:bg-blue-950/20 dark:text-blue-450'
                        }`}>
                          <Calendar size={18} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-850 dark:text-slate-100">{bill.name}</p>
                          <span className="text-[10px] text-slate-450 flex items-center gap-1.5 mt-0.5">
                            <span>Due: {new Date(bill.due_date).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className={isUrgent ? 'text-rose-505 dark:text-rose-450 font-bold' : ''}>
                              {daysLeft < 0 ? 'Overdue!' : `${daysLeft} days left`}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-905 dark:text-slate-100">${bill.amount.toFixed(2)}</span>
                        <button 
                          onClick={() => handlePayBill(bill.id)}
                          className="px-2.5 py-1 bg-emerald-605 text-white hover:bg-emerald-500 text-[10px] font-bold rounded-lg shadow shadow-emerald-500/10 transition"
                          title="Pay bill"
                        >
                          Mark Paid
                        </button>
                        <button 
                          onClick={() => handleDeleteBill(bill.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition"
                          title="Delete entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Paid Archive section */}
          {paid.length > 0 && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow opacity-75 hover:opacity-100 transition duration-300">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Paid Archive</h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-[220px] overflow-y-auto pr-1">
                {paid.map((bill) => (
                  <div key={bill.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-900 flex items-center justify-center">
                        <CheckCircle size={16} className="text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 line-through">{bill.name}</p>
                        <span className="text-[9px] text-slate-450 mt-0.5">Paid • Recurrence: {bill.recurrence}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-500 line-through">${bill.amount.toFixed(2)}</span>
                      <button 
                        onClick={() => handleDeleteBill(bill.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition"
                        title="Delete entry"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
