import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Sparkles, HelpCircle, Save, Trash2, ArrowUpRight, TrendingUp } from 'lucide-react';

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Setup forms
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  // AI recommendations state
  const [incomeVal, setIncomeVal] = useState('3000');
  const [recs, setRecs] = useState([]);
  const [recsLoading, setRecsLoading] = useState(false);

  const categories = ['Food', 'Shopping', 'Travel', 'Education', 'Bills', 'Entertainment', 'Health', 'Others'];

  const fetchData = async () => {
    setLoading(true);
    try {
      const [budList, expList] = await Promise.all([
        api.budgets.list(),
        api.expenses.list()
      ]);
      setBudgets(budList);
      setExpenses(expList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    try {
      await api.budgets.create({
        category,
        amount: parseFloat(amount),
        month
      });
      setAmount('');
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to save budget');
    }
  };

  const handleDeleteBudget = async (id) => {
    if (!window.confirm("Delete this budget constraint?")) return;
    try {
      await api.budgets.delete(id);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete budget');
    }
  };

  const triggerAIRecommendations = async () => {
    setRecsLoading(true);
    try {
      const suggestions = await api.budgets.getRecommendations(parseFloat(incomeVal));
      setRecs(suggestions);
    } catch (err) {
      alert(err.message || 'Failed to fetch recommendations');
    } finally {
      setRecsLoading(false);
    }
  };

  const applyRecommendation = async (recCat, recAmount) => {
    try {
      await api.budgets.create({
        category: recCat,
        amount: recAmount,
        month
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Process actual expenditures for comparison
  const getSpentForCategory = (cat) => {
    const relevantExpenses = expenses.filter(e => 
      e.category === cat && e.date.toString().startsWith(month)
    );
    return relevantExpenses.reduce((sum, e) => sum + e.amount, 0);
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Budget Planner</h2>
        <p className="text-xs text-slate-400 mt-1">Specify and track spending limits by category.</p>
      </div>

      {/* Main setup layout splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Set limit form & AI Suggester */}
        <div className="space-y-6 lg:col-span-1">
          {/* Create form */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">Set Category Budget</h3>
            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Category</label>
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Limit Amount ($)</label>
                <input 
                  type="number"
                  placeholder="e.g. 500"
                  required
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Budget Month</label>
                <input 
                  type="month"
                  required
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition"
              >
                <Save size={14} />
                <span>Save Budget</span>
              </button>
            </form>
          </div>

          {/* AI Recommended budget */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50/50 to-indigo-50/20 dark:from-slate-900/40 dark:to-slate-900/10 border border-blue-100/40 dark:border-slate-800/80 shadow">
            <div className="flex items-center gap-1.5 mb-3">
              <Sparkles size={16} className="text-blue-500 animate-pulse" />
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200">AI Budget Recommendations</h3>
            </div>
            <p className="text-[11px] text-slate-450 mb-4 leading-relaxed">
              Based on the 50/30/20 budgeting rule, let the Budget Planning Agent draft suggested boundaries.
            </p>
            
            <div className="space-y-3">
              <div className="flex gap-2">
                <input 
                  type="number"
                  placeholder="Monthly Income"
                  value={incomeVal}
                  onChange={e => setIncomeVal(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none text-slate-800 dark:text-slate-200"
                />
                <button 
                  onClick={triggerAIRecommendations}
                  disabled={recsLoading}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition shrink-0"
                >
                  {recsLoading ? 'Drafting...' : 'Recommend'}
                </button>
              </div>

              {recs.length > 0 && (
                <div className="mt-3 divide-y divide-blue-100/50 dark:divide-slate-800/50 max-h-[220px] overflow-y-auto pr-1">
                  {recs.map((rec, i) => (
                    <div key={i} className="py-2.5 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{rec.category}</p>
                        <p className="text-[9px] text-slate-450 mt-0.5">{rec.reason}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">${rec.amount}</span>
                        <button
                          onClick={() => applyRecommendation(rec.category, rec.amount)}
                          className="text-[9px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                          title="Apply this suggested budget constraint"
                        >
                          <span>Apply</span>
                          <ArrowUpRight size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Budgets Progress Tracker list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Active Budget Limits ({month})</h3>
              <span className="text-[10px] text-slate-450 font-medium">Selected Month</span>
            </div>

            {loading ? (
              <div className="text-center py-12 text-xs text-slate-400">Loading configurations...</div>
            ) : budgets.filter(b => b.month === month).length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">No budget boundaries set for {month} yet.</div>
            ) : (
              <div className="space-y-6">
                {budgets.filter(b => b.month === month).map((b) => {
                  const spent = getSpentForCategory(b.category);
                  const pct = Math.min((spent / b.amount) * 100, 100);
                  const isOver = spent > b.amount;
                  const isWarning = spent >= b.amount * 0.8;

                  let progressColor = 'bg-blue-600';
                  if (isOver) progressColor = 'bg-rose-600';
                  else if (isWarning) progressColor = 'bg-amber-500';

                  return (
                    <div key={b.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{b.category}</span>
                          {isOver && <span className="ml-2 text-[9px] font-bold text-rose-650 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400 px-1.5 py-0.5 rounded">OVER LIMIT</span>}
                          {!isOver && isWarning && <span className="ml-2 text-[9px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400 px-1.5 py-0.5 rounded">80% WARN</span>}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-650 dark:text-slate-350">
                            <strong>${spent.toFixed(2)}</strong> of ${b.amount.toFixed(2)} ({pct.toFixed(0)}%)
                          </span>
                          <button 
                            onClick={() => handleDeleteBudget(b.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      
                      {/* Bar progress */}
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                        <div className={`h-full ${progressColor} transition-all duration-500`} style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
