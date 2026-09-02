import React, { useState } from 'react';
import {
  Landmark,
  Sparkles,
  HelpCircle,
  RefreshCw,
  FileSpreadsheet,
  ShieldCheck,
  FileText,
  ChevronDown,
  CreditCard,
  Scan,
  Receipt,
} from 'lucide-react';
import { LegalModalType } from './LegalModals';

interface HeaderProps {
  onReset: () => void;
  hasData: boolean;
  modelUsed?: string;
  currentMode: 'statement' | 'pdf-to-word';
  onModeChange: (mode: 'statement' | 'pdf-to-word') => void;
  onOpenLegalModal?: (type: LegalModalType) => void;
  activePath?: string;
  onNavigate?: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  hasData,
  modelUsed,
  currentMode,
  onModeChange,
  onOpenLegalModal,
  activePath = '/',
  onNavigate,
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [showToolsMenu, setShowToolsMenu] = useState(false);

  const handleNavigateTool = (path: string) => {
    setShowToolsMenu(false);
    if (onNavigate) {
      onNavigate(path);
    }
  };

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Title */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => handleNavigateTool('/')}
            className="flex items-center space-x-3 text-left group"
          >
            <div className="p-2 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm sm:text-base md:text-lg font-bold text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                  FreePDFtoExcel<span className="text-indigo-600">.org</span>
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  100% Free
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Convert bank statements to Excel (.xlsx) & documents to Word (.docx)
              </p>
            </div>
          </button>
        </div>

        {/* Feature Mode Switcher & Tools Menu */}
        <div className="flex items-center space-x-2">
          {/* Quick Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowToolsMenu(!showToolsMenu)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
              <span>All Converters</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showToolsMenu ? 'rotate-180' : ''}`} />
            </button>

            {showToolsMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Excel & Financial Parsers
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigateTool('/bank-statement-pdf-to-excel')}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Bank Statement to Excel</div>
                    <div className="text-[10px] text-slate-400">Checking & savings statements</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateTool('/credit-card-statement-to-excel')}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                >
                  <CreditCard className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Credit Card Statement to Excel</div>
                    <div className="text-[10px] text-slate-400">Amex, Chase, Citi, Apple Card</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateTool('/scanned-pdf-to-excel')}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                >
                  <Scan className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Scanned PDF to Excel (OCR)</div>
                    <div className="text-[10px] text-slate-400">Photocopies & paper snapshots</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateTool('/invoice-pdf-to-excel')}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                >
                  <Receipt className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Invoice & Receipt to Excel</div>
                    <div className="text-[10px] text-slate-400">Line items, tax, and totals</div>
                  </div>
                </button>

                <div className="border-t border-slate-100 my-1.5" />

                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Word Document Converter
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigateTool('/pdf-to-word')}
                  className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                >
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <div className="font-semibold">PDF to Word (.docx)</div>
                    <div className="text-[10px] text-slate-400">Reports, contracts & text</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {modelUsed && (
            <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
              {modelUsed}
            </span>
          )}

          <button
            onClick={() => setShowHelp(!showHelp)}
            id="btn-help-guide"
            className="px-3 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors text-xs font-medium flex items-center gap-1.5 border border-slate-200"
            title="How parsing works"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          {onOpenLegalModal && (
            <button
              onClick={() => onOpenLegalModal('privacy')}
              id="btn-privacy-legal"
              className="px-3 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors text-xs font-medium hidden md:flex items-center gap-1.5 border border-slate-200"
              title="Privacy & Policies"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Privacy</span>
            </button>
          )}

          {hasData && currentMode === 'statement' && (
            <button
              onClick={onReset}
              id="btn-reset-data"
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Statement</span>
            </button>
          )}
        </div>
      </div>

      {/* Guide Popover Drawer */}
      {showHelp && (
        <div className="border-t border-slate-200 bg-slate-50/95 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-700">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                1. Bank Statement to Excel (.xlsx)
              </div>
              <p className="text-slate-600 leading-relaxed">
                Standardizes irregular statement dates into <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono">YYYY-MM-DD</code>. Multi-line split merchant names are joined automatically, with formulas sanitized against CSV injection.
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                2. PDF to Word Document (.docx)
              </div>
              <p className="text-slate-600 leading-relaxed">
                Converts any PDF, scanned contract, report, or paper into structured Microsoft Word (.docx) documents preserving headings, paragraphs, bullet points, and data tables.
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                3. Privacy & Zero-Retention
              </div>
              <p className="text-slate-600 leading-relaxed">
                All document parsing runs in transient memory with immediate stream processing. No financial records or document contents are saved to disk.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};


