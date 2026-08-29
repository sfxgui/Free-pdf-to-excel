import React, { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  Zap,
  CheckCircle,
  Lock,
  Layers,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const FAQS = [
  {
    q: 'Is this PDF to Word and Excel converter really 100% free?',
    a: 'Yes, absolutely! You can convert as many PDF bank statements, credit card bills, and PDF documents into Excel spreadsheets (.xlsx) or Microsoft Word files (.docx) as you need with no subscription fees, credit card requirements, or daily limits. The service is sustainably funded through standard display ads.',
  },
  {
    q: 'How does AI handle multi-line split transaction descriptions that regular OCR fails on?',
    a: 'Traditional OCR and basic regex tools split text mechanically line by line, which breaks multi-line merchant descriptions (such as airline itinerary numbers, hotel locations, or wire memos) across multiple rows. Our multimodal AI analyzes the spatial grid layout to recognize and combine multi-line vendor notes into a single cohesive row.',
  },
  {
    q: 'Are my financial records, banking statements, and uploaded files kept private?',
    a: 'Yes. We utilize a strict Zero Data Retention architecture. All PDF and image data is processed in transient server memory during extraction and immediately destroyed once the converted file is sent to your browser. No financial records, account numbers, or document contents are ever written to disk or stored in databases.',
  },
  {
    q: 'Which banks and credit card statements are supported?',
    a: 'Our AI model is bank-agnostic and supports statements from Chase, Bank of America, Wells Fargo, American Express, Citibank, Capital One, Barclays, Discover, Apple Card, US Bank, TD Bank, HSBC, credit unions, and international financial institutions.',
  },
  {
    q: 'Can I convert scanned PDFs, invoices, contracts, and images (PNG/JPG)?',
    a: 'Yes. The converter features advanced multimodal visual recognition that handles both text-native PDFs and scanned physical documents or mobile camera snapshots (PNG, JPG, WebP) up to 25MB.',
  },
  {
    q: 'What formatting is preserved in the Word (.docx) conversion?',
    a: 'The PDF to Word converter accurately translates the document structure into native Microsoft Word elements: Document Titles, Section Headings (H1, H2, H3), Body Paragraphs with bold and italic typography, Bullet Lists, and Styled Tables with colored header rows.',
  },
  {
    q: 'How are positive debits and negative credits handled in the Excel export?',
    a: 'The output follows standardized accounting best practices: purchases, fees, and debits are represented as positive numbers, while payments, statement credits, and refunds are formatted as negative values. All dates are normalized to YYYY-MM-DD.',
  },
];

export const SeoContentSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <section className="mt-12 space-y-10 max-w-5xl mx-auto text-slate-800 border-t border-slate-200 pt-10">
      {/* 3-Step Visual Process Guide */}
      <div className="space-y-4 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
          <Zap className="w-3.5 h-3.5 text-indigo-600" />
          Fast & Intuitive Workflow
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          How to Convert PDF to Excel or Word in 3 Simple Steps
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
          Transform unstructured financial statements and complex PDF documents into clean, editable spreadsheets and documents in seconds.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-left">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2 relative">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
              1
            </div>
            <h3 className="text-sm font-bold text-slate-900">Upload Your PDF or Image</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Drag and drop your PDF bank statement, credit card bill, legal contract, or scanned document up to 25MB. You can also paste raw text directly.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2 relative">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
              2
            </div>
            <h3 className="text-sm font-bold text-slate-900">AI Analyzes & Structures Data</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Multimodal neural models detect table grids, sanitize formulas against CSV injection, merge split descriptions, and classify transaction categories.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2 relative">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center">
              3
            </div>
            <h3 className="text-sm font-bold text-slate-900">Download Formatted .xlsx or .docx</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Instantly download clean, audit-ready Microsoft Excel spreadsheets (.xlsx) or formatted Microsoft Word documents (.docx) ready for accounting or editing.
            </p>
          </div>
        </div>
      </div>

      {/* Feature Comparison & Deep Dive */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Why Choose Our AI-Powered Document Converter?
          </h3>
          <p className="text-xs text-slate-600">
            Compare traditional OCR software with next-generation spatial AI understanding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
              Bank & Credit Card Statement Parser
            </div>
            <ul className="space-y-1.5 text-slate-600">
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Automatic multi-line merchant description reconstruction</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Standardized YYYY-MM-DD dates with auto-detected statement years</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Sign convention: Debits (+), Credits/Payments (-)</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Formula sanitization preventing spreadsheet injection attacks</span>
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-600" />
              PDF to Microsoft Word (.docx) Synthesizer
            </div>
            <ul className="space-y-1.5 text-slate-600">
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Preserves complete visual hierarchy: Title, H1, H2, H3 headings</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Generates real Word tables with styled header rows</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Retains bullet points, quotes, and typographic emphasis</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>In-browser interactive element editor before downloading</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions (FAQ) Section */}
      <div className="space-y-4">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            Got Questions?
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-500">
            Everything you need to know about the free conversion engine and privacy guarantees.
          </p>
        </div>

        <div className="space-y-2.5 max-w-3xl mx-auto pt-2">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-all duration-150 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="flex-1">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-indigo-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
