import React, { useState } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { StatementSummaryCard } from './components/StatementSummaryCard';
import { TransactionTable } from './components/TransactionTable';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { ExportToolbar } from './components/ExportToolbar';
import { RawTextModal } from './components/RawTextModal';
import { PdfToWordConverter } from './components/PdfToWordConverter';
import { AdBanner } from './components/AdBanner';
import { LegalModals, LegalModalType } from './components/LegalModals';
import { SeoContentSection } from './components/SeoContentSection';
import { Footer } from './components/Footer';
import { ParsedStatementResult, ParseOptions, Transaction } from './types';
import { AlertCircle, Sparkles, ShieldCheck, FileSpreadsheet } from 'lucide-react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<'statement' | 'pdf-to-word'>('statement');
  const [parsedResult, setParsedResult] = useState<ParsedStatementResult | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showRawModal, setShowRawModal] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<LegalModalType>(null);

  const handleParseStatement = async (
    fileData: { base64?: string; mimeType?: string; rawText?: string; fileName?: string },
    options: ParseOptions
  ) => {
    setIsLoading(true);
    setError(null);
    setLoadingStep('Reading document pages...');

    try {
      // Step simulated progression for responsive feedback
      const timer1 = setTimeout(() => {
        setLoadingStep('AI is analyzing visual layout & merging split descriptions...');
      }, 1000);
      const timer2 = setTimeout(() => {
        setLoadingStep('Standardizing dates (YYYY-MM-DD) & transaction amounts...');
      }, 2500);

      const response = await fetch('/api/parse-statement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileBase64: fileData.base64,
          mimeType: fileData.mimeType,
          rawText: fileData.rawText,
          customInstructions: options.customInstructions,
          provider: options.provider,
          openaiApiKey: options.openaiApiKey,
        }),
      });

      clearTimeout(timer1);
      clearTimeout(timer2);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${response.status}`);
      }

      const result: ParsedStatementResult = await response.json();

      if (!result.transactions || result.transactions.length === 0) {
        throw new Error('No transaction line items could be extracted from this document.');
      }

      setParsedResult(result);
      setTransactions(result.transactions);
    } catch (err: any) {
      console.error('Parsing error:', err);
      setError(err.message || 'An error occurred while parsing the statement.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleReset = () => {
    setParsedResult(null);
    setTransactions([]);
    setError(null);
  };

  // Recalculate summary metrics on transaction updates
  const currentSummary = React.useMemo(() => {
    if (!parsedResult) return null;
    const totalDebits = transactions
      .filter((t) => t.amount > 0)
      .reduce((a, b) => a + b.amount, 0);
    const totalCredits = transactions
      .filter((t) => t.amount < 0)
      .reduce((a, b) => a + b.amount, 0);

    return {
      ...parsedResult.summary,
      totalDebits: Number(totalDebits.toFixed(2)),
      totalCredits: Number(totalCredits.toFixed(2)),
      netAmount: Number((totalDebits + totalCredits).toFixed(2)),
    };
  }, [parsedResult, transactions]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Top Navigation */}
      <Header
        onReset={handleReset}
        hasData={Boolean(parsedResult)}
        modelUsed={parsedResult?.modelUsed}
        currentMode={currentMode}
        onModeChange={(mode) => {
          setCurrentMode(mode);
          setError(null);
        }}
        onOpenLegalModal={(type) => setActiveLegalModal(type)}
      />

      {/* Placement 1: Top Leaderboard AdSense Banner */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <AdBanner
          slotId="1001200300"
          format="leaderboard"
          fallbackText="Top Leaderboard (728x90 desktop / 320x50 mobile) • High-visibility above the fold."
        />
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">
        {/* Mode 1: PDF to Word Document Converter */}
        {currentMode === 'pdf-to-word' ? (
          <PdfToWordConverter onBackToParser={() => setCurrentMode('statement')} />
        ) : (
          /* Mode 2: Bank & Credit Card Statement Parser to Excel */
          <>
            {/* Error Alert */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-start space-x-3 text-xs animate-in fade-in duration-200">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-rose-900">Failed to parse statement</p>
                  <p className="leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {!parsedResult ? (
              <div className="space-y-8">
                <div className="text-center max-w-2xl mx-auto space-y-2 pt-2 sm:pt-4">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    AI Credit Card & Bank Statement Parser
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Upload your PDF statements or pick a sample statement. Intelligently extracts transaction line items, merges split descriptions, and converts them directly into a clean Excel (.xlsx) file.
                  </p>
                </div>

                {/* Upload Area */}
                <UploadZone
                  onParse={handleParseStatement}
                  isLoading={isLoading}
                  loadingStep={loadingStep}
                />

                {/* Feature Highlights Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto pt-4 text-xs">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      Multi-Line Description Merging
                    </div>
                    <p className="text-slate-500 leading-relaxed">
                      Banks often split descriptions across multiple rows. AI merges them into a clean vendor name instead of breaking table rows.
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      Bank & Credit Card Agnostic
                    </div>
                    <p className="text-slate-500 leading-relaxed">
                      Handles Chase, Amex, Wells Fargo, BoA, Citi, Apple Card, and local credit unions without manual regex templating.
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                      Standardized Excel Export
                    </div>
                    <p className="text-slate-500 leading-relaxed">
                      Generates an .xlsx file with standardized YYYY-MM-DD dates, positive charges, negative payments, and category tags.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* View 2: Results & Interactive Table */
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Action Toolbar */}
                <ExportToolbar
                  result={parsedResult}
                  transactions={transactions}
                  onOpenRawTextModal={() => setShowRawModal(true)}
                />

                {/* Placement 2: Post-Conversion AdSense Banner (High Engagement) */}
                <AdBanner
                  slotId="4005006000"
                  format="horizontal"
                  fallbackText="AdSense Post-Conversion Banner • High conversion area above transaction metrics & Excel table."
                />

                {/* Statement Summary Card */}
                {currentSummary && (
                  <StatementSummaryCard
                    summary={currentSummary}
                    institutionName={parsedResult.institutionName}
                    accountType={parsedResult.accountType}
                    accountNumberLast4={parsedResult.accountNumberLast4}
                    transactionCount={transactions.length}
                    processingTimeMs={parsedResult.processingTimeMs}
                    modelUsed={parsedResult.modelUsed}
                  />
                )}

                {/* Analytics Breakdown */}
                <AnalyticsCharts
                  transactions={transactions}
                  currency={parsedResult.currency}
                />

                {/* Interactive Data Table */}
                <TransactionTable
                  transactions={transactions}
                  onUpdateTransactions={setTransactions}
                  currency={parsedResult.currency}
                />
              </div>
            )}
          </>
        )}

        {/* Placement 3: Bottom AdSense Banner */}
        <AdBanner
          slotId="7008009000"
          format="horizontal"
          fallbackText="Bottom Leaderboard Banner • Placed before the FAQ & guide section."
        />

        {/* Rich SEO Content & FAQ Section (Essential for Google AdSense Approval) */}
        <SeoContentSection />
      </main>

      {/* Site Footer with Legal, Disclosures, & Navigation Links */}
      <Footer
        onOpenLegalModal={(type) => setActiveLegalModal(type)}
        activeMode={currentMode === 'pdf-to-word' ? 'word' : 'statement'}
        onSelectMode={(mode) => {
          setCurrentMode(mode === 'word' ? 'pdf-to-word' : 'statement');
          setError(null);
        }}
      />

      {/* Raw Text Modal */}
      <RawTextModal
        isOpen={showRawModal}
        onClose={() => setShowRawModal(false)}
        result={parsedResult}
      />

      {/* Mandatory Legal & Contact Modals (Privacy Policy, Terms of Service, About, Contact) */}
      <LegalModals
        activeModal={activeLegalModal}
        onClose={() => setActiveLegalModal(null)}
      />
    </div>
  );
}


