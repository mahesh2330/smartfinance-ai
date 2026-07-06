import React, { useState, useEffect } from 'react';
import { api, exportToCSV } from '../utils/api';
import { Sparkles, Download, Printer, TrendingUp, DollarSign, ArrowUpRight, BarChart3 } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Reports() {
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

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

  // Filter lists for selected month
  const monthIncomes = incomes.filter(i => i.date.toString().startsWith(month));
  const monthExpenses = expenses.filter(e => e.date.toString().startsWith(month));

  const totalInc = monthIncomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExp = monthExpenses.reduce((sum, item) => sum + item.amount, 0);
  const netSavings = Math.max(totalInc - totalExp, 0);
  const savingsRate = totalInc > 0 ? (netSavings / totalInc) * 100 : 0;

  // Process category breakdowns
  const categories = ['Food', 'Shopping', 'Travel', 'Education', 'Bills', 'Entertainment', 'Health', 'Others'];
  const breakdown = categories.map(cat => {
    const amount = monthExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
    const pct = totalExp > 0 ? (amount / totalExp) * 100 : 0;
    return { category: cat, amount, percentage: pct };
  }).sort((a, b) => b.amount - a.amount);

  // Bar chart data for the current month vs previous 3 months
  const monthlyTotals = {};
  expenses.forEach(e => {
    const monthYear = e.date.toString().slice(0, 7); // YYYY-MM
    monthlyTotals[monthYear] = (monthlyTotals[monthYear] || 0) + e.amount;
  });

  const months = Object.keys(monthlyTotals).sort().slice(-4);
  const barData = {
    labels: months.map(m => {
      const d = new Date(m + "-02"); // avoid local tz offsets
      return d.toLocaleString('default', { month: 'short', year: '2-digit' });
    }),
    datasets: [
      {
        label: 'Expenses ($)',
        data: months.map(m => monthlyTotals[m]),
        backgroundColor: '#3b82f6',
        borderRadius: 8,
      }
    ]
  };

  const handleExportCSV = () => {
    const headers = ["Category", "Spend Amount ($)", "Percentage of Expenses (%)", "Month"];
    const rows = breakdown.map(item => [
      item.category,
      item.amount.toFixed(2),
      item.percentage.toFixed(1),
      month
    ]);
    exportToCSV(`spending_report_${month}`, headers, rows);
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Financial Reports</h2>
          <p className="text-xs text-slate-400 mt-1">Deep analysis tables and printable cash summaries.</p>
        </div>

        <div className="flex items-center gap-3">
          <input 
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-slate-800 dark:text-slate-200"
          />
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-250 rounded-xl text-xs font-semibold transition"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-250 rounded-xl text-xs font-semibold transition"
          >
            <Printer size={14} />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {/* Overview mini-cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Monthly Cash-In</p>
          <h3 className="text-xl font-extrabold mt-1 text-slate-800 dark:text-slate-100">${totalInc.toFixed(2)}</h3>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Monthly Cash-Out</p>
          <h3 className="text-xl font-extrabold mt-1 text-rose-600">${totalExp.toFixed(2)}</h3>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Savings Velocity</p>
          <h3 className="text-xl font-extrabold mt-1 text-emerald-600">
            ${netSavings.toFixed(2)} ({savingsRate.toFixed(0)}%)
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Category breakdowns */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
            <h3 className="text-sm font-semibold text-slate-850 dark:text-slate-200 mb-6">Expense Distribution Breakdown</h3>
            
            {loading ? (
              <div className="text-center py-6 text-xs text-slate-400">Aggregating records...</div>
            ) : breakdown.filter(item => item.amount > 0).length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">No expense records found for {month}.</div>
            ) : (
              <div className="space-y-4">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 pb-2 text-[10px] font-bold text-slate-400 uppercase">
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Amount ($)</th>
                      <th className="pb-3 text-right">Percentage (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                    {breakdown.filter(item => item.amount > 0).map((item) => (
                      <tr key={item.category} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                        <td className="py-3 font-semibold text-slate-700 dark:text-slate-350">{item.category}</td>
                        <td className="py-3 font-bold text-slate-900 dark:text-slate-100">${item.amount.toFixed(2)}</td>
                        <td className="py-3 text-right text-slate-500">{item.percentage.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Comparative bar graph */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow flex flex-col h-full">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-1.5">
              <BarChart3 size={14} className="text-blue-500" />
              <span>Comparative Velocity</span>
            </h3>
            
            <div className="flex-1 relative h-64">
              {months.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No previous month values cached.</div>
              ) : (
                <Bar 
                  data={barData} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } }
                  }} 
                />
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
