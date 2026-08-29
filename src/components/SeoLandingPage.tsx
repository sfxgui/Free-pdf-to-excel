import React, { useState, useEffect } from 'react';
import { SeoPageConfig, SEO_PAGES } from '../data/seoPages';
import { UploadZone } from './UploadZone';
import { ParseOptions } from '../types';
import {
  Sparkles,
  ShieldCheck,
  FileSpreadsheet,
  Scan,
  Receipt,
  CreditCard,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Zap,
  Lock,
  ArrowRight,
  Home,
  ChevronRight,
  Table,
  Layers,
  FileText,
} from 'lucide-react';

interface SeoLandingPageProps {
  config: SeoPageConfig;
  onParse: (
    fileData: { base64?: string; mimeType?: string; rawText?: string; fileName?: string },
    options: ParseOptions
  ) => void;
  isLoading: boolean;
  loadingStep: string;
  onNavigate: (path: string) => void;
}

export const SeoLandingPage: React.FC<SeoLandingPageProps> = ({
  config,
  onParse,
  isLoading,
  loadingStep,
  onNavigate,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Update Document Title, Meta Tags & Schema.org JSON-LD dynamically
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${config.metaTitle} | Free PDF Converter`;

      // Update meta description
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', config.metaDescription);
      }

      // Update OpenGraph tags
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', config.metaTitle);
      }
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) {
        ogDesc.setAttribute('content', config.metaDescription);
      }

      // Inject Schema.org FAQPage + WebApplication JSON-LD
      const scriptId = 'seo-structured-data-jsonld';
      let scriptTag = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = scriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }

      const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            'name': config.h1,
            'url': window.location.href,
            'applicationCategory': 'BusinessApplication',
            'operatingSystem': 'All',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD',
            },
            'description': config.metaDescription,
          },
          {
            '@type': 'FAQPage',
            'mainEntity': config.faqs.map((faq) => ({
              '@type': 'Question',
              'name': faq.q,
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': faq.a,
              },
            })),
          },
        ],
      };

      scriptTag.textContent = JSON.stringify(structuredData);
    }
  }, [config]);

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-indigo-600" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-4 h-4 text-indigo-600" />;
      case 'FileSpreadsheet':
        return <FileSpreadsheet className="w-4 h-4 text-indigo-600" />;
      case 'Scan':
        return <Scan className="w-4 h-4 text-indigo-600" />;
      case 'Receipt':
        return <Receipt className="w-4 h-4 text-indigo-600" />;
      case 'CreditCard':
        return <CreditCard className="w-4 h-4 text-indigo-600" />;
      default:
        return <CheckCircle className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-200">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-xs text-slate-500 pt-1" aria-label="Breadcrumb">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="hover:text-indigo-600 transition-colors flex items-center gap-1"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="text-slate-400">Converters</span>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="font-semibold text-slate-800">{config.navTitle}</span>
      </nav>

      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-3 pt-2">
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            {config.badge}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
            <Lock className="w-3 h-3" />
            100% Free & No Sign-Up
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
          {config.h1}
        </h1>

        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {config.subheadline}
        </p>
      </div>

      {/* Long-Tail Converter Quick Switcher */}
      <div className="max-w-4xl mx-auto bg-slate-100 p-1.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-center gap-1 text-xs">
        {Object.values(SEO_PAGES).map((p) => {
          const isActive = p.slug === config.slug;
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => onNavigate(p.path)}
              className={`px-3 py-2 rounded-xl font-semibold transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {p.slug.includes('credit') ? (
                <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              ) : p.slug.includes('invoice') ? (
                <Receipt className="w-3.5 h-3.5 text-indigo-600" />
              ) : p.slug.includes('scan') ? (
                <Scan className="w-3.5 h-3.5 text-indigo-600" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span>{p.navTitle}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onNavigate('/pdf-to-word')}
          className="px-3 py-2 rounded-xl font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/50 transition-all flex items-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5 text-indigo-600" />
          <span>PDF to Word (.docx)</span>
        </button>
      </div>

      {/* Upload Zone */}
      <UploadZone
        onParse={onParse}
        isLoading={isLoading}
        loadingStep={loadingStep}
        customTitle={config.uploadTitle}
        customSubtitle={config.uploadSubtitle}
        customAcceptLabel={config.fileAcceptLabel}
      />

      {/* 3 Key Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-xs">
        {config.features.map((f, idx) => (
          <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              {renderIcon(f.iconName)}
              <span>{f.title}</span>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11px]">{f.description}</p>
          </div>
        ))}
      </div>

      {/* Live Sample Output Preview */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Table className="w-4 h-4 text-indigo-600" />
              Sample Formatted Excel (.xlsx) Output
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Clean tabular structure generated automatically from your uploaded files.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 self-start sm:self-auto">
            Accounting Ready
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr>
                {config.sampleTableColumns.map((col, idx) => (
                  <th
                    key={idx}
                    className="px-3.5 py-2.5 text-left font-bold text-slate-700 uppercase tracking-wider text-[10px]"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {config.sampleTableRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
                  {config.sampleTableColumns.map((col, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2 text-slate-700 font-mono text-[11px]">
                      {row[col] || '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* How It Works Steps */}
      <div className="max-w-4xl mx-auto space-y-4 text-center pt-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
          <Zap className="w-3.5 h-3.5 text-indigo-600" />
          3-Step Conversion Workflow
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          How to Convert {config.navTitle} in Seconds
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-left">
          {config.howItWorksSteps.map((step) => (
            <div key={step.step} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                {step.step}
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">{step.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Deep Dive & Technical Advantage */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-2xs">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            {config.deepDiveTitle}
          </h3>
          <p className="text-xs text-slate-600">{config.deepDiveSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {config.comparisonPoints.map((point, idx) => (
            <div key={idx} className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-slate-700 leading-relaxed text-[11px]">{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Frequently Asked Questions (FAQ) Section */}
      <div className="max-w-3xl mx-auto space-y-4 pt-4">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            Common Questions
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Frequently Asked Questions about {config.navTitle}
          </h2>
        </div>

        <div className="space-y-2 pt-2">
          {config.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <span className="flex-1">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-indigo-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Related Tools Internal Linking Grid */}
      <div className="max-w-4xl mx-auto pt-6 border-t border-slate-200 space-y-4">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center">
          Explore Other Free Conversion Utilities
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {config.relatedSlugs.map((slug) => {
            const related = SEO_PAGES[slug];
            if (!related) return null;
            return (
              <button
                key={slug}
                type="button"
                onClick={() => onNavigate(related.path)}
                className="p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-xs transition-all text-left group space-y-1.5"
              >
                <div className="font-bold text-slate-900 text-xs group-hover:text-indigo-600 transition-colors flex items-center justify-between">
                  <span>{related.navTitle}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {related.subheadline}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
