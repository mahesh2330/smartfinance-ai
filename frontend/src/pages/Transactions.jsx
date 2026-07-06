import React, { useState, useEffect } from 'react';
import { api, exportToCSV } from '../utils/api';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Download, 
  Printer, 
  Trash2, 
  Filter, 
  Sparkles 
} from 'lucide-react';

export default function Transactions() {
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all'); // all, income, expense
  const [category, setCategory] = useState('all');

  const categories = ['Food', 'Shopping', 'Travel', 'Education', 'Bills', 'Entertainment', 'Health', 'Others', 'Salary', 'Freelance', 'Investment', 'Gift'];

  const fetchData = async () => {
    setLoading(true);
    try {
      const [inc, exp] = await Promise.all([
        api.incomes.list(),
        api.expenses.list()
      ]);
      setIncomes(inc);
      setExpenses(exp);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id, isExpense) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    try {
      if (isExpense) {
        await api.expenses.delete(id);
      } else {
        await api.incomes.delete(id);
      }
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete transaction');
    }
  };

  // Compile and merge
  const allTransactions = [
    ...incomes.map(i => ({ ...i, isExpense: false })),
    ...expenses.map(e => ({ ...e, isExpense: true }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  // Apply filters
  const filtered = allTransactions.filter(tx => {
    const textMatch = (tx.description || tx.source || '').toLowerCase().includes(search.toLowerCase());
    
    const typeMatch = 
      type === 'all' ? true :
      type === 'income' ? !tx.isExpense : tx.isExpense;

    const categoryMatch = 
      category === 'all' ? true :
      tx.category === category;

    return textMatch && typeMatch && categoryMatch;
  });

  // Export CSV Action
  const handleExportCSV = () => {
    const headers = ["Type", "Amount ($)", "Category", "Date", "Description", "AI Flagged Duplicate"];
    const rows = filtered.map(tx => [
      tx.isExpense ? "Expense" : "Income",
      tx.amount.toFixed(2),
      tx.category,
      tx.date,
      tx.description || tx.source || '',
      tx.is_duplicate ? "Yes" : "No"
    ]);
    exportToCSV("smartfinance_transactions", headers, rows);
  };

  // Export PDF / Print Action
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Transactions Log</h2>
          <p className="text-xs text-slate-400 mt-1">Review, search, and filter your absolute cash ledger.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-250 rounded-xl text-xs font-semibold transition"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
          <button 
            onClick={handlePrintPDF}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-250 rounded-xl text-xs font-semibold transition"
          >
            <Printer size={14} />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {/* Filters card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-450" />
          <input 
            type="text" 
            placeholder="Search description..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-slate-850 dark:text-slate-200"
          />
        </div>

        {/* Type Filter */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-lg">
          <Filter size={14} className="text-slate-450 shrink-0" />
          <select 
            value={type} 
            onChange={e => setType(e.target.value)}
            className="w-full bg-transparent text-xs focus:outline-none text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Types</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-lg">
          <Filter size={14} className="text-slate-450 shrink-0" />
          <select 
            value={category} 
            onChange={e => setCategory(e.target.value)}
            className="w-full bg-transparent text-xs focus:outline-none text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-xs text-slate-400">Loading ledger logs...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No matching transactions found.</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 text-[10px] uppercase font-bold text-slate-450 tracking-wider">
                  <th className="py-4 px-6">Type</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Description</th>
                  <th className="py-4 px-6 text-right print:hidden">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filtered.map((tx) => {
                  const dateStr = new Date(tx.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition">
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          tx.isExpense 
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450' 
                            : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450'
                        }`}>
                          {tx.isExpense ? <ArrowDownRight size={10} /> : <ArrowUpRight size={10} />}
                          {tx.isExpense ? 'Expense' : 'Income'}
                        </span>
                      </td>
                      <td className={`py-4 px-6 font-bold ${
                        tx.isExpense ? 'text-rose-600' : 'text-emerald-600'
                      }`}>
                        {tx.isExpense ? '-' : '+'}${tx.amount.toFixed(2)}
                      </td>
                      <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">
                        {tx.category}
                      </td>
                      <td className="py-4 px-6 text-slate-450">
                        {dateStr}
                      </td>
                      <td className="py-4 px-6 text-slate-800 dark:text-slate-200">
                        <div className="flex items-center gap-1.5">
                          <span>{tx.description || tx.source || 'Transaction'}</span>
                          {tx.isExpense && tx.is_duplicate && (
                            <span 
                              className="bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 p-0.5 rounded text-[8px] font-bold inline-flex items-center gap-0.5"
                              title="Potential duplicate transaction flag"
                            >
                              <Sparkles size={8} />
                              <span>DUPLICATE</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right print:hidden">
                        <button 
                          onClick={() => handleDelete(tx.id, tx.isExpense)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition"
                          title="Delete transaction"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
