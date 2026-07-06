import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import OverviewCards from '../components/OverviewCards';
import SpendingCharts from '../components/SpendingCharts';
import RecentTransactions from '../components/RecentTransactions';
import UpcomingBillsList from '../components/UpcomingBillsList';
import AIRecommendations from '../components/AIRecommendations';
import { Plus, HelpCircle, X, DollarSign, Tag, Calendar, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { darkMode } = useAuth();
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [savings, setSavings] = useState([]);
  const [bills, setBills] = useState([]);
  const [insights, setInsights] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(true);

  // Modals state
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  // Form states
  const [incAmount, setIncAmount] = useState('');
  const [incCategory, setIncCategory] = useState('Salary');
  const [incDate, setIncDate] = useState(new Date().toISOString().split('T')[0]);
  const [incDesc, setIncDesc] = useState('');

  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('Food');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expDesc, setExpDesc] = useState('');
  
  const [modalError, setModalError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [incData, expData, budData, savData, billData] = await Promise.all([
        api.incomes.list(),
        api.expenses.list(),
        api.budgets.list(),
        api.savings.list(),
        api.bills.list()
      ]);

      setIncomes(incData);
      setExpenses(expData);
      setBudgets(budData);
      setSavings(savData);
      setBills(billData);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIInsights = async () => {
    setInsightsLoading(true);
    try {
      const data = await api.ai.getDashboardInsights();
      setInsights(data);
    } catch (err) {
      console.error(err);
    } finally {
      setInsightsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchAIInsights();
  }, []);

  // Summary Metrics calculations
  const incomeTotal = incomes.reduce((sum, item) => sum + item.amount, 0);
  const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const savingsTotal = savings.reduce((sum, item) => sum + item.current_amount, 0);

  // Remaining budget calculation for current month
  const currentMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM
  const currentMonthBudgets = budgets.filter(b => b.month === currentMonthStr);
  const totalBudgeted = currentMonthBudgets.reduce((sum, b) => sum + b.amount, 0);
  
  const currentMonthExpenses = expenses.filter(e => e.date.toString().startsWith(currentMonthStr));
  const totalSpentThisMonth = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetRemaining = Math.max(totalBudgeted - totalSpentThisMonth, 0);

  // Handle Income Add
  const handleAddIncome = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!incAmount || parseFloat(incAmount) <= 0) {
      setModalError('Please enter a valid amount.');
      return;
    }

    try {
      await api.incomes.create({
        amount: parseFloat(incAmount),
        category: incCategory,
        date: incDate,
        description: incDesc
      });
      // reset form & close modal
      setIncAmount('');
      setIncDesc('');
      setIncomeModalOpen(false);
      fetchData();
      fetchAIInsights();
    } catch (err) {
      setModalError(err.message || 'Failed to add income.');
    }
  };

  // Handle Expense Add
  const handleAddExpense = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!expAmount || parseFloat(expAmount) <= 0) {
      setModalError('Please enter a valid amount.');
      return;
    }

    try {
      await api.expenses.create({
        amount: parseFloat(expAmount),
        category: expCategory,
        date: expDate,
        description: expDesc
      });
      // reset form & close modal
      setExpAmount('');
      setExpDesc('');
      setExpenseModalOpen(false);
      fetchData();
      fetchAIInsights();
    } catch (err) {
      setModalError(err.message || 'Failed to add expense.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400 font-medium animate-pulse">Syncing personal finance ledger...</p>
      </div>
    );
  }

  // Combine incomes & expenses for Recent Activity component
  const allTransactions = [
    ...incomes.map(i => ({ ...i, category: i.category || 'Income' })),
    ...expenses
  ];

  return (
    <div className="space-y-6">
      
      {/* Welcome Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Financial Overview</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time ledger updates coordinated by AI agents.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIncomeModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow shadow-blue-500/10 transition"
          >
            <Plus size={16} />
            <span>Add Income</span>
          </button>
          <button 
            onClick={() => setExpenseModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow shadow-emerald-500/10 transition"
          >
            <Plus size={16} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <OverviewCards 
        incomeTotal={incomeTotal} 
        expenseTotal={expenseTotal} 
        savingsTotal={savingsTotal} 
        budgetRemaining={budgetRemaining} 
      />

      {/* AI Recommendation Banner */}
      <AIRecommendations insights={insights} loading={insightsLoading} />

      {/* Spending Charts (Pie and Bar) */}
      <SpendingCharts expenses={expenses} darkMode={darkMode} />

      {/* Bottom grids: Recent Activity and Upcoming Bills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentTransactions transactions={allTransactions} />
        <UpcomingBillsList bills={bills} onBillPaid={fetchData} />
      </div>


      {/* --- ADD INCOME MODAL --- */}
      {incomeModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-sm">Add Income Record</h3>
              <button onClick={() => setIncomeModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><X size={16} /></button>
            </div>
            
            <form onSubmit={handleAddIncome} className="p-6 space-y-4">
              {modalError && <p className="text-xs text-rose-500">{modalError}</p>}
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amount ($)</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
                  <input required type="number" step="0.01" value={incAmount} onChange={e => setIncAmount(e.target.value)} placeholder="0.00" className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                <div className="relative">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
                  <select value={incCategory} onChange={e => setIncCategory(e.target.value)} className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150">
                    <option value="Salary">Salary</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Investment">Investment</option>
                    <option value="Gift">Gift</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Transaction Date</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
                  <input required type="date" value={incDate} onChange={e => setIncDate(e.target.value)} className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description (Optional)</label>
                <div className="relative">
                  <FileText size={14} className="absolute left-3 top-3 text-slate-450" />
                  <textarea rows="2" value={incDesc} onChange={e => setIncDesc(e.target.value)} placeholder="e.g. Monthly salary payout" className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150" />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition mt-2">
                Save Income
              </button>
            </form>
          </div>
        </div>
      )}


      {/* --- ADD EXPENSE MODAL --- */}
      {expenseModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-sm">Add Expense Record</h3>
              <button onClick={() => setExpenseModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><X size={16} /></button>
            </div>
            
            <form onSubmit={handleAddExpense} className="p-6 space-y-4">
              {modalError && <p className="text-xs text-rose-500">{modalError}</p>}
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amount ($)</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
                  <input required type="number" step="0.01" value={expAmount} onChange={e => setExpAmount(e.target.value)} placeholder="0.00" className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                <div className="relative">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
                  <select value={expCategory} onChange={e => setExpCategory(e.target.value)} className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150">
                    <option value="Food">Food</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Travel">Travel</option>
                    <option value="Education">Education</option>
                    <option value="Bills">Bills</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Health">Health</option>
                    <option value="Others">Others (AI Auto-detect)</option>
                  </select>
                </div>
                <p className="text-[9px] text-slate-450">Selecting "Others (AI Auto-detect)" triggers the Expense Tracking Agent to classify via Gemini.</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Transaction Date</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
                  <input required type="date" value={expDate} onChange={e => setExpDate(e.target.value)} className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description / Vendor</label>
                <div className="relative">
                  <FileText size={14} className="absolute left-3 top-3 text-slate-450" />
                  <textarea rows="2" required value={expDesc} onChange={e => setExpDesc(e.target.value)} placeholder="e.g. Starbuck Coffee Co." className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-150" />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition mt-2">
                Save Expense
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
