import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { StatementSummaryCard } from './components/StatementSummaryCard';
import { TransactionTable } from './components/TransactionTable';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { ExportToolbar } from './components/ExportToolbar';
import { RawTextModal } from './components/RawTextModal';
import { PdfToWordConverter } from './components/PdfToWordConverter';
import { AdBanner } from './components/AdBanner';
import { LegalModals, LegalModalType } from './components/LegalModals';
import { Footer } from './components/Footer';
import { SeoLandingPage } from './components/SeoLandingPage';
import { SEO_PAGES, DEFAULT_PAGE_SLUG } from './data/seoPages';
import { ParsedStatementResult, ParseOptions, Transaction } from './types';
import { AlertCircle } from 'lucide-react';

export default function App() {
  // Client-side URL Routing State
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      return path && path !== '/' ? path : '/bank-statement-pdf-to-excel';
    }
    return '/bank-statement-pdf-to-excel';
  });

  const [parsedResult, setParsedResult] = useState<ParsedStatementResult | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showRawModal, setShowRawModal] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<LegalModalType>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path === '/privacy-policy' || path === '/privacy') return 'privacy';
      if (path === '/terms-of-service' || path === '/terms') return 'terms';
      if (path === '/about') return 'about';
      if (path === '/contact') return 'contact';
    }
    return null;
  });

  // Sync browser popstate (back/forward button) and direct URL handling
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/privacy-policy' || path === '/privacy') {
        setActiveLegalModal('privacy');
      } else if (path === '/terms-of-service' || path === '/terms') {
        setActiveLegalModal('terms');
      } else if (path === '/about') {
        setActiveLegalModal('about');
      } else if (path === '/contact') {
        setActiveLegalModal('contact');
      } else {
        setActiveLegalModal(null);
        setCurrentPath(path && path !== '/' ? path : '/bank-statement-pdf-to-excel');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (path: string) => {
    const normalized = path === '/' ? '/bank-statement-pdf-to-excel' : path;
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setCurrentPath(normalized);
    setError(null);
  };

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
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Resolve current active SEO page config
  const activeSlug = currentPath.replace(/^\//, '') || DEFAULT_PAGE_SLUG;
  const currentSeoConfig = SEO_PAGES[activeSlug] || SEO_PAGES[DEFAULT_PAGE_SLUG];

  // Recalculate summary metrics on transaction updates
  const currentSummary = useMemo(() => {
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

  const isWordMode = currentPath === '/pdf-to-word';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Top Navigation */}
      <Header
        onReset={handleReset}
        hasData={Boolean(parsedResult)}
        modelUsed={parsedResult?.modelUsed}
        currentMode={isWordMode ? 'pdf-to-word' : 'statement'}
        onModeChange={(mode) => {
          handleNavigate(mode === 'pdf-to-word' ? '/pdf-to-word' : '/bank-statement-pdf-to-excel');
        }}
        activePath={currentPath}
        onNavigate={handleNavigate}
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
        {/* Error Alert */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-start space-x-3 text-xs animate-in fade-in duration-200">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-rose-900">Failed to process document</p>
              <p className="leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* View 1: Word Document Converter */}
        {isWordMode ? (
          <PdfToWordConverter onBackToParser={() => handleNavigate('/bank-statement-pdf-to-excel')} />
        ) : parsedResult ? (
          /* View 2: Parsed Result View (Excel & Interactive Spreadsheet Table) */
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
                extractionMode={parsedResult.extractionMode}
                tokenSavings={parsedResult.tokenSavings}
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
        ) : (
          /* View 3: Dedicated Long-Tail SEO Landing Page */
          <SeoLandingPage
            config={currentSeoConfig}
            onParse={handleParseStatement}
            isLoading={isLoading}
            loadingStep={loadingStep}
            onNavigate={handleNavigate}
          />
        )}

        {/* Placement 3: Bottom AdSense Banner */}
        <AdBanner
          slotId="7008009000"
          format="horizontal"
          fallbackText="Bottom Leaderboard Banner • Placed before footer links."
        />
      </main>

      {/* Site Footer with Legal, Disclosures, & Long-Tail Links */}
      <Footer
        onOpenLegalModal={(type) => {
          if (type) {
            const slug =
              type === 'privacy'
                ? '/privacy-policy'
                : type === 'terms'
                ? '/terms-of-service'
                : `/${type}`;
            if (typeof window !== 'undefined') {
              window.history.pushState({}, '', slug);
            }
          }
          setActiveLegalModal(type);
        }}
        activePath={currentPath}
        onNavigate={handleNavigate}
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
        onClose={() => {
          if (typeof window !== 'undefined') {
            window.history.pushState({}, '', currentPath);
          }
          setActiveLegalModal(null);
        }}
      />
    </div>
  );
}



