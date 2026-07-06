import React from 'react';
import { Bot, Sparkles, AlertCircle, ArrowDownCircle } from 'lucide-react';

export default function AIRecommendations({ insights, loading }) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow animate-pulse">
        <div className="h-4 bg-slate-200 dark:bg-slate-850 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-3 bg-slate-200 dark:bg-slate-850 rounded"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-850 rounded w-5/6"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-850 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  const prediction = insights?.predicted_next_month_expenses ?? 0;
  const reason = insights?.increasing_reason || 'Calculating spend changes... Add more transactions to feed models.';
  const cutting = insights?.cost_cutting_opportunities || 'No active cost-cutting recommendations yet.';
  const trend = insights?.trend_summary || 'Analyzing category patterns...';

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50/70 to-emerald-50/50 dark:from-slate-900/60 dark:to-emerald-950/20 border border-blue-100/50 dark:border-slate-800/80 shadow flex flex-col gap-6">
      
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/20 pulse-animation">
            <Bot size={18} />
          </div>
          <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200 uppercase tracking-wider">AI Copilot Insights</h3>
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-100/85 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
          <Sparkles size={10} />
          <span>Active Agents (5)</span>
        </span>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Next Month Forecast */}
        <div className="bg-white/80 dark:bg-slate-950/70 p-4 rounded-xl border border-blue-100/30 dark:border-slate-850">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <ArrowDownCircle size={14} className="text-blue-500" />
            <span className="text-[10px] font-medium uppercase tracking-wide">Next Month Forecast</span>
          </div>
          <h4 className="text-xl font-bold text-slate-850 dark:text-slate-100">${prediction.toFixed(2)}</h4>
          <p className="text-[10px] text-slate-450 mt-1">Based on previous category velocities.</p>
        </div>

        {/* Highlight Trend */}
        <div className="bg-white/80 dark:bg-slate-950/70 p-4 rounded-xl border border-blue-100/30 dark:border-slate-850 md:col-span-2">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <AlertCircle size={14} className="text-emerald-500" />
            <span className="text-[10px] font-medium uppercase tracking-wide">Trend Forecast Summary</span>
          </div>
          <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
            {trend}
          </p>
        </div>
      </div>

      {/* Explanations & Advice */}
      <div className="space-y-4">
        {/* Why is spending increasing */}
        <div>
          <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Anatomy of Outflows</h5>
          <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed bg-white/40 dark:bg-slate-950/30 p-3 rounded-lg border border-slate-100 dark:border-slate-800/40">
            {reason}
          </p>
        </div>

        {/* Cost Cutting Opportunity */}
        <div>
          <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Cost-Cutting Recommendations</h5>
          <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed bg-white/40 dark:bg-slate-950/30 p-3 rounded-lg border border-slate-100 dark:border-slate-800/40">
            {cutting}
          </p>
        </div>
      </div>

    </div>
  );
}
