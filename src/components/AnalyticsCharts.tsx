import React, { useMemo } from 'react';
import { PieChart, TrendingUp, DollarSign, Store } from 'lucide-react';
import { Transaction } from '../types';

interface AnalyticsChartsProps {
  transactions: Transaction[];
  currency?: string;
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  transactions,
  currency = 'USD',
}) => {
  // Category Breakdown
  const categoryStats = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    let totalPurchases = 0;

    transactions.forEach((t) => {
      if (t.amount > 0) {
        const cat = t.category || 'Other';
        if (!map[cat]) map[cat] = { total: 0, count: 0 };
        map[cat].total += t.amount;
        map[cat].count += 1;
        totalPurchases += t.amount;
      }
    });

    return Object.entries(map)
      .map(([name, data]) => ({
        name,
        total: data.total,
        count: data.count,
        percentage: totalPurchases > 0 ? (data.total / totalPurchases) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [transactions]);

  // Top 5 Largest Purchases
  const topExpenses = useMemo(() => {
    return [...transactions]
      .filter((t) => t.amount > 0)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions]);

  if (transactions.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Category Breakdown Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <PieChart className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Spending by Category</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {categoryStats.length} Categories
          </span>
        </div>

        <div className="space-y-2.5 pt-1">
          {categoryStats.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No purchases recorded.</p>
          ) : (
            categoryStats.slice(0, 6).map((cat) => (
              <div key={cat.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-800">{cat.name}</span>
                  <div className="space-x-2">
                    <span className="font-mono text-slate-900 font-bold">
                      ${cat.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[11px] text-slate-400">({cat.percentage.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-1.5 rounded-full"
                    style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Top 5 Largest Expenses */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
              <Store className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Top 5 Largest Charges</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Highest Value</span>
        </div>

        <div className="divide-y divide-slate-100">
          {topExpenses.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No charges found.</p>
          ) : (
            topExpenses.map((t, idx) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-slate-900 line-clamp-1">{t.description}</div>
                    <div className="text-[11px] text-slate-400">{t.date} • {t.category}</div>
                  </div>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  ${t.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
