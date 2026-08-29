import React from 'react';
import { ShieldCheck, FileSpreadsheet, FileText, Lock, Sparkles, Heart } from 'lucide-react';
import { LegalModalType } from './LegalModals';

interface FooterProps {
  onOpenLegalModal: (type: LegalModalType) => void;
  activeMode: 'statement' | 'word';
  onSelectMode: (mode: 'statement' | 'word') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenLegalModal,
  activeMode,
  onSelectMode,
}) => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/80 backdrop-blur-xs text-xs text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 text-sm tracking-tight">
                Free PDF Converter
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              AI-powered document and statement processing suite. Convert bank statements into clean Excel spreadsheets and PDF documents into editable Word files.
            </p>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 w-fit">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>Zero data retention guarantee</span>
            </div>
          </div>

          {/* Col 2: Free Online Tools */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Conversion Tools
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectMode('statement')}
                  className={`hover:text-indigo-600 transition-colors text-left flex items-center gap-1.5 ${
                    activeMode === 'statement' ? 'text-indigo-600 font-bold' : 'text-slate-600'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  PDF Bank Statement to Excel (.xlsx)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectMode('word')}
                  className={`hover:text-indigo-600 transition-colors text-left flex items-center gap-1.5 ${
                    activeMode === 'word' ? 'text-indigo-600 font-bold' : 'text-slate-600'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  PDF Document to Word (.docx)
                </button>
              </li>
              <li className="text-slate-400">Credit Card Statement Parser</li>
              <li className="text-slate-400">Financial OCR Table Extractor</li>
            </ul>
          </div>

          {/* Col 3: Supported Institutions & Formats */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Supported Formats
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Tested with statements from Chase, Bank of America, Wells Fargo, American Express, Citi, Discover, Apple Card, Barclays, and general PDF/scanned documents.
            </p>
            <div className="flex flex-wrap gap-1 text-[10px] text-slate-600">
              <span className="bg-slate-100 px-2 py-0.5 rounded">PDF</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">PNG</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">JPG</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">XLSX</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">DOCX</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">CSV</span>
            </div>
          </div>

          {/* Col 4: Mandatory Legal & Trust */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Legal & Trust
            </h4>
            <ul className="space-y-2 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('privacy')}
                  className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  Privacy Policy & Cookies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('terms')}
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('about')}
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('contact')}
                  className="text-slate-600 hover:text-indigo-600 transition-colors"
                >
                  Contact & Support
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with AdSense Cookie Disclosure */}
        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>
            © 2026 Free PDF to Word or Excel Converter. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLegalModal('privacy')}
              className="hover:underline"
            >
              Ad & Cookie Choices
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenLegalModal('contact')}
              className="hover:underline"
            >
              Feedback
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
