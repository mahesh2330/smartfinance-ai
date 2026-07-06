import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function SpendingCharts({ expenses, darkMode }) {
  // 1. Process data for Pie chart: Expenses by Category
  const categories = ['Food', 'Shopping', 'Travel', 'Education', 'Bills', 'Entertainment', 'Health', 'Others'];
  const categoryTotals = categories.reduce((acc, cat) => {
    acc[cat] = 0;
    return acc;
  }, {});

  expenses.forEach(e => {
    if (categoryTotals[e.category] !== undefined) {
      categoryTotals[e.category] += e.amount;
    } else {
      categoryTotals['Others'] = (categoryTotals['Others'] || 0) + e.amount;
    }
  });

  const pieData = {
    labels: Object.keys(categoryTotals).filter(cat => categoryTotals[cat] > 0),
    datasets: [
      {
        data: Object.values(categoryTotals).filter(val => val > 0),
        backgroundColor: [
          '#3b82f6', // Blue (Food)
          '#ec4899', // Pink (Shopping)
          '#10b981', // Emerald (Travel)
          '#f59e0b', // Amber (Education)
          '#8b5cf6', // Violet (Bills)
          '#f97316', // Orange (Entertainment)
          '#06b6d4', // Cyan (Health)
          '#64748b'  // Slate (Others)
        ],
        borderWidth: darkMode ? 2 : 1,
        borderColor: darkMode ? '#0f172a' : '#ffffff',
      },
    ],
  };

  // 2. Process data for Bar chart: Expenses by Month
  const monthlyTotals = {};
  expenses.forEach(e => {
    // e.date comes in as YYYY-MM-DD
    const dateObj = new Date(e.date);
    const monthYear = dateObj.toLocaleString('default', { month: 'short', year: '2-digit' });
    monthlyTotals[monthYear] = (monthlyTotals[monthYear] || 0) + e.amount;
  });

  // Sort months chronologically if needed, for simplicity we just sort keys
  const sortedMonths = Object.keys(monthlyTotals).reverse().slice(-6); // Last 6 months

  const barData = {
    labels: sortedMonths,
    datasets: [
      {
        label: 'Monthly Spending ($)',
        data: sortedMonths.map(m => monthlyTotals[m]),
        backgroundColor: 'rgba(59, 130, 246, 0.85)',
        hoverBackgroundColor: '#3b82f6',
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: darkMode ? '#94a3b8' : '#475569',
          font: { family: 'Outfit' }
        }
      },
      tooltip: {
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: darkMode ? '#94a3b8' : '#475569', font: { family: 'Outfit' } }
      },
      y: {
        grid: { color: darkMode ? '#334155' : '#f1f5f9' },
        ticks: { color: darkMode ? '#94a3b8' : '#475569', font: { family: 'Outfit' } }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: darkMode ? '#94a3b8' : '#475569',
          font: { family: 'Outfit', size: 11 }
        }
      },
      tooltip: {
        titleFont: { family: 'Outfit' },
        bodyFont: { family: 'Outfit' }
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Pie Chart */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
        <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">Spending by Category</h3>
        <div className="h-64 relative flex items-center justify-center">
          {pieData.labels.length === 0 ? (
            <span className="text-xs text-slate-400">No expense records available to chart.</span>
          ) : (
            <Pie data={pieData} options={pieOptions} />
          )}
        </div>
      </div>

      {/* Monthly Bar Chart */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow">
        <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">Monthly Spend Trends</h3>
        <div className="h-64 relative">
          {sortedMonths.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <span className="text-xs text-slate-400">No expense records available to chart.</span>
            </div>
          ) : (
            <Bar data={barData} options={chartOptions} />
          )}
        </div>
      </div>
    </div>
  );
}
