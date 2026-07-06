import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { PiggyBank, Plus, HelpCircle, Sparkles, TrendingUp, RefreshCw, Trash2, Calendar } from 'lucide-react';

export default function Savings() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Goal Form
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('');

  // Selected Goal Analysis State
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Add/Update Funds State
  const [updateGoalId, setUpdateGoalId] = useState(null);
  const [fundAmount, setFundAmount] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const list = await api.savings.list();
      setGoals(list);
      
      // Auto-select first goal for analysis if none selected yet
      if (list.length > 0 && !selectedGoal) {
        setSelectedGoal(list[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!name || !targetAmount || !targetDate) return;
    try {
      await api.savings.create({
        name,
        target_amount: parseFloat(targetAmount),
        current_amount: parseFloat(currentAmount || 0),
        target_date: targetDate
      });
      // reset
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setTargetDate('');
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to create savings goal');
    }
  };

  const handleFundUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!fundAmount || parseFloat(fundAmount) < 0) return;
    try {
      const goal = goals.find(g => g.id === updateGoalId);
      const newTotal = goal.current_amount + parseFloat(fundAmount);
      const updated = await api.savings.update(updateGoalId, newTotal);
      
      setUpdateGoalId(null);
      setFundAmount('');
      fetchData();
      
      // Update analysis if it was the selected goal
      if (selectedGoal && selectedGoal.id === updateGoalId) {
        setSelectedGoal(updated);
      }
    } catch (err) {
      alert(err.message || 'Failed to update goal funds');
    }
  };

  const runGoalAnalysis = async (goal) => {
    setSelectedGoal(goal);
    setAnalysisLoading(true);
    setAnalysis(null);
    try {
      const data = await api.savings.analyze(goal.id);
      setAnalysis(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalysisLoading(false);
    }
  };

  useEffect(() => {
    if (selectedGoal) {
      runGoalAnalysis(selectedGoal);
    }
  }, [selectedGoal?.id, selectedGoal?.current_amount]);

  const handleDeleteGoal = async (id) => {
    if (!window.confirm("Delete this savings goal?")) return;
    try {
      await api.savings.delete(id);
      if (selectedGoal?.id === id) {
        setSelectedGoal(null);
        setAnalysis(null);
      }
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete goal');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Savings Goals</h2>
        <p className="text-xs text-slate-400 mt-1">Specify savings objectives and model outcomes with AI agents.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Add goal & update funds */}
        <div className="space-y-6 lg:col-span-1">
          {/* Create Goal Form */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">New Savings Target</h3>
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Goal Name</label>
                <input required type="text" placeholder="e.g. Vacation Home Deposit" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Target Amount ($)</label>
                <input required type="number" placeholder="e.g. 10000" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Starting Balance ($)</label>
                <input type="number" placeholder="0" value={currentAmount} onChange={e => setCurrentAmount(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-405 uppercase tracking-wide">Target Date</label>
                <input required type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none" />
              </div>

              <button type="submit" className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition">
                <Plus size={14} />
                <span>Create Goal</span>
              </button>
            </form>
          </div>

          {/* Quick Fund Addition Modal/Widget */}
          {updateGoalId && (
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 shadow animate-in fade-in duration-200">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">Add Funds to Goal</h3>
              <form onSubmit={handleFundUpdateSubmit} className="flex gap-2">
                <input 
                  type="number" 
                  required
                  placeholder="Amount" 
                  value={fundAmount} 
                  onChange={e => setFundAmount(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none text-slate-805 dark:text-slate-200" 
                />
                <button type="submit" className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shrink-0">Add</button>
                <button type="button" onClick={() => setUpdateGoalId(null)} className="px-2 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 rounded-lg text-xs shrink-0">Cancel</button>
              </form>
            </div>
          )}
        </div>

        {/* Right column: Goals progress list & AI strategy analysis */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Goals list */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-6">Your Savings Goals</h3>

            {loading ? (
              <div className="text-center py-12 text-xs text-slate-400">Loading goals...</div>
            ) : goals.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">No savings targets configured.</div>
            ) : (
              <div className="space-y-6">
                {goals.map((goal) => {
                  const pct = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
                  const isSelected = selectedGoal?.id === goal.id;
                  
                  return (
                    <div 
                      key={goal.id} 
                      onClick={() => setSelectedGoal(goal)}
                      className={`p-4 rounded-xl border transition cursor-pointer ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50/15 dark:bg-blue-950/10' 
                          : 'border-slate-150 dark:border-slate-850 hover:border-slate-250 dark:hover:border-slate-800 bg-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5">
                            <PiggyBank size={14} className="text-blue-500" />
                            {goal.name}
                          </h4>
                          <span className="text-[9px] text-slate-450 flex items-center gap-1 mt-1">
                            <Calendar size={10} />
                            Target Date: {new Date(goal.target_date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setUpdateGoalId(goal.id); }}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-lg transition"
                          >
                            Add Funds
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteGoal(goal.id); }}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                          <span>${goal.current_amount.toFixed(0)} saved</span>
                          <span>Target: ${goal.target_amount.toFixed(0)} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI Advisor Panel */}
          {selectedGoal && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50/70 to-emerald-50/50 dark:from-slate-900/50 dark:to-emerald-950/20 border border-blue-100/40 dark:border-slate-800 shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={16} className="text-emerald-500 animate-pulse" />
                  <h3 className="text-sm font-semibold text-slate-905 dark:text-slate-100">
                    AI Advisor Target Analysis: <span className="text-blue-600 dark:text-blue-400 font-bold">{selectedGoal.name}</span>
                  </h3>
                </div>
                <button 
                  onClick={() => runGoalAnalysis(selectedGoal)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-650 hover:bg-white/50 dark:hover:bg-slate-800"
                  title="Recalculate advice"
                >
                  <RefreshCw size={12} />
                </button>
              </div>

              {analysisLoading ? (
                <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                  <span>Savings Advisor Agent evaluating cash flows...</span>
                </div>
              ) : analysis ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white/80 dark:bg-slate-950/70 p-3 rounded-lg border border-slate-100 dark:border-slate-850">
                      <p className="text-[9px] uppercase tracking-wide text-slate-450 font-semibold mb-0.5">Recommended Monthly Target</p>
                      <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">${analysis.monthly_savings_target.toFixed(2)}</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-950/70 p-3 rounded-lg border border-slate-100 dark:border-slate-850">
                      <p className="text-[9px] uppercase tracking-wide text-slate-450 font-semibold mb-0.5">Estimated Duration Required</p>
                      <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">{analysis.timeline_months} months</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Actionable Target Strategies</h4>
                    <ul className="space-y-2">
                      {analysis.strategies.map((strat, idx) => (
                        <li key={idx} className="text-xs text-slate-650 dark:text-slate-350 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                          <span>{strat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white/40 dark:bg-slate-950/30 p-3 rounded-lg border border-slate-100/50 dark:border-slate-800/40 text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
                    "{analysis.advice}"
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-slate-400">Failed to load savings advice.</div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
