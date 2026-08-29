import React from 'react';
import {
  CreditCard,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  ReceiptText,
  Clock,
  Zap,
  CheckCircle,
} from 'lucide-react';
import { StatementSummary } from '../types';

interface StatementSummaryCardProps {
  summary: StatementSummary;
  institutionName?: string;
  accountType?: string;
  accountNumberLast4?: string;
  transactionCount: number;
  processingTimeMs?: number;
  modelUsed?: string;
  extractionMode?: string;
  tokenSavings?: string;
}

export const StatementSummaryCard: React.FC<StatementSummaryCardProps> = ({
  summary,
  institutionName,
  accountType,
  accountNumberLast4,
  transactionCount,
  processingTimeMs,
  modelUsed,
  extractionMode,
  tokenSavings,
}) => {
  const formatCurrency = (amount: number) => {
    const isNegative = amount < 0;
    const formatted = Math.abs(amount).toLocaleString('en-US', {
      style: 'currency',
      currency: summary.currency || 'USD',
      minimumFractionDigits: 2,
    });
    return isNegative ? `-${formatted}` : formatted;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Banner with Statement Metadata */}
      <div className="bg-slate-900 text-white px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3.5">
          <div className="p-2 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-xs">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-white">
                {institutionName || 'Statement Overview'}
              </h2>
              {accountNumberLast4 && (
                <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
                  •••• {accountNumberLast4}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {accountType || 'Financial Statement'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          {summary.statementPeriod?.startDate && summary.statementPeriod?.endDate && (
            <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {summary.statementPeriod.startDate} &rarr; {summary.statementPeriod.endDate}
              </span>
            </div>
          )}

          {extractionMode && (
            <div className="flex items-center gap-1 bg-emerald-950/80 text-emerald-300 px-2.5 py-1 rounded-md border border-emerald-800/60 font-medium">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>{extractionMode}</span>
            </div>
          )}

          {processingTimeMs && (
            <div className="flex items-center gap-1 bg-indigo-950/80 text-indigo-300 px-2.5 py-1 rounded-md border border-indigo-800/60 font-mono">
              <Clock className="w-3 h-3 text-indigo-400" />
              <span>{(processingTimeMs / 1000).toFixed(2)}s</span>
            </div>
          )}
        </div>
      </div>

      {/* 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 border-b border-slate-100">
        {/* Total Purchases / Debits */}
        <div className="p-4 sm:p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
            <span>Purchases & Charges</span>
            <span className="p-1 rounded-md bg-slate-100 text-slate-700">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {formatCurrency(summary.totalDebits)}
          </p>
          <p className="text-[11px] text-slate-400">Positive numbers in export</p>
        </div>

        {/* Total Payments & Credits */}
        <div className="p-4 sm:p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
            <span>Payments & Credits</span>
            <span className="p-1 rounded-md bg-indigo-50 text-indigo-600">
              <ArrowDownLeft className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-indigo-600 tracking-tight">
            {formatCurrency(summary.totalCredits)}
          </p>
          <p className="text-[11px] text-slate-400">Negative numbers in export</p>
        </div>

        {/* Net Change */}
        <div className="p-4 sm:p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
            <span>Net Statement Total</span>
            <span className="p-1 rounded-md bg-slate-100 text-slate-700">
              <DollarSign className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {formatCurrency(summary.netAmount)}
          </p>
          <p className="text-[11px] text-slate-400">Charges less credits</p>
        </div>

        {/* Total Records Extracted */}
        <div className="p-4 sm:p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
            <span>Rows Extracted</span>
            <span className="p-1 rounded-md bg-slate-100 text-slate-700">
              <ReceiptText className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {transactionCount}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-green-600 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span>Ready for Excel export</span>
          </div>
        </div>
      </div>
    </div>
  );
};
