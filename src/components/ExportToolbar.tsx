import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Copy,
  Check,
  FileCode,
  FileText,
  Share2,
} from 'lucide-react';
import { ParsedStatementResult, Transaction } from '../types';
import {
  exportTransactionsToExcel,
  exportTransactionsToCSV,
  exportTransactionsToJSON,
  sanitizeFormulaInjection,
} from '../utils/excelExport';

interface ExportToolbarProps {
  result: ParsedStatementResult;
  transactions: Transaction[];
  onOpenRawTextModal: () => void;
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({
  result,
  transactions,
  onOpenRawTextModal,
}) => {
  const [copied, setCopied] = useState(false);

  const handleExportExcel = () => {
    const institution = (result.institutionName || 'statement')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_');
    const fileName = `${institution}_transactions_${new Date().toISOString().split('T')[0]}.xlsx`;
    exportTransactionsToExcel(result, transactions, fileName);
  };

  const handleExportCSV = () => {
    const institution = (result.institutionName || 'statement')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_');
    const fileName = `${institution}_transactions_${new Date().toISOString().split('T')[0]}.csv`;
    exportTransactionsToCSV(transactions, fileName);
  };

  const handleExportJSON = () => {
    const dataToExport = {
      ...result,
      transactions,
    };
    exportTransactionsToJSON(dataToExport);
  };

  const handleCopyToClipboard = async () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = transactions.map((t) =>
      [
        sanitizeFormulaInjection(t.date),
        sanitizeFormulaInjection(t.description),
        sanitizeFormulaInjection(t.category),
        sanitizeFormulaInjection(t.type.toUpperCase()),
        t.amount.toFixed(2),
      ].join('\t')
    );
    const text = [headers.join('\t'), ...rows].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Failed to copy to clipboard', e);
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border border-slate-800">
      {/* Left Info */}
      <div className="flex items-center space-x-3.5">
        <div className="w-11 h-11 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">
            Export Clean Transactions Table
          </h3>
          <p className="text-xs text-slate-400">
            {transactions.length} items ready • Formatted Excel with Multi-sheet Summary & Categorization
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Primary Download Excel Button */}
        <button
          onClick={handleExportExcel}
          id="btn-download-excel"
          className="flex-1 sm:flex-none px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
        >
          <Download className="w-4 h-4 text-white" />
          <span>Download Excel (.xlsx)</span>
        </button>

        {/* CSV Button */}
        <button
          onClick={handleExportCSV}
          id="btn-download-csv"
          className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 border border-slate-700 cursor-pointer"
          title="Download as Comma-Separated Values (.csv)"
        >
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>

        {/* Copy to Clipboard */}
        <button
          onClick={handleCopyToClipboard}
          id="btn-copy-clipboard"
          className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 border border-slate-700 cursor-pointer"
          title="Copy rows to clipboard for pasting into Google Sheets or Excel"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-indigo-400 font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy TSV</span>
            </>
          )}
        </button>

        {/* JSON */}
        <button
          onClick={handleExportJSON}
          id="btn-export-json"
          className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition-colors flex items-center gap-1 border border-slate-700 cursor-pointer"
          title="Export structured JSON"
        >
          <FileCode className="w-3.5 h-3.5" />
          <span>JSON</span>
        </button>

        {/* Raw Text Modal */}
        <button
          onClick={onOpenRawTextModal}
          id="btn-view-raw-text"
          className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition-colors flex items-center gap-1 border border-slate-700 cursor-pointer"
          title="View raw extracted text and prompt"
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Raw Text</span>
        </button>
      </div>
    </div>
  );
};
