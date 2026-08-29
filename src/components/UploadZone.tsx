import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  FileCode,
  ArrowRight,
  Shield,
  Layers,
  Key,
} from 'lucide-react';
import { SAMPLE_STATEMENTS } from '../data/sampleStatements';
import { ParseOptions, SampleStatement } from '../types';

interface UploadZoneProps {
  onParse: (
    fileData: { base64?: string; mimeType?: string; rawText?: string; fileName?: string },
    options: ParseOptions
  ) => void;
  isLoading: boolean;
  loadingStep: string;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onParse, isLoading, loadingStep }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste' | 'samples'>('upload');
  const [selectedFile, setSelectedFile] = useState<{ file: File; base64: string } | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Advanced Options
  const [customInstructions, setCustomInstructions] = useState('');
  const [provider, setProvider] = useState<'gemini' | 'openai'>('gemini');
  const [openaiKey, setOpenaiKey] = useState('');
  const [autoCategorize, setAutoCategorize] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setValidationError(null);

    // 1. Check size limit (max 25MB)
    const MAX_BYTES = 25 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      setValidationError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum allowed size is 25MB.`);
      return;
    }

    // 2. Check supported MIME types
    const validMimes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/heic'];
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name);

    if (!isPDF && !isImage) {
      setValidationError('Please upload a PDF bank statement or a scanned statement image (JPG, PNG, WebP).');
      return;
    }

    // 3. For large photo scans, downscale if dimensions exceed 2048px for fast transmission
    if (isImage && typeof window !== 'undefined') {
      try {
        const optimizedBase64 = await resizeImageIfLarge(file);
        setSelectedFile({ file, base64: optimizedBase64 });
        return;
      } catch (err) {
        console.warn('Image optimization fallback to standard reader', err);
      }
    }

    // Standard PDF reader
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const base64 = result.split(',')[1];
      setSelectedFile({ file, base64 });
    };
    reader.onerror = () => {
      setValidationError('Failed to read the file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  // Helper to downscale camera photos for faster OCR upload
  const resizeImageIfLarge = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const maxDim = 2048;
        let { width, height } = img;

        if (width > maxDim || height > maxDim || file.size > 2 * 1024 * 1024) {
          if (width > height && width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            const reader = new FileReader();
            reader.onload = (e) => resolve((e.target?.result as string).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          resolve(dataUrl.split(',')[1]);
        } else {
          const reader = new FileReader();
          reader.onload = (e) => resolve((e.target?.result as string).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    const options: ParseOptions = {
      customInstructions: customInstructions.trim(),
      autoCategorize,
      provider,
      openaiApiKey: openaiKey.trim(),
    };

    if (activeTab === 'upload' && selectedFile) {
      onParse(
        {
          base64: selectedFile.base64,
          mimeType: selectedFile.file.type || 'application/pdf',
          fileName: selectedFile.file.name,
        },
        options
      );
    } else if (activeTab === 'paste' && pastedText.trim()) {
      onParse(
        {
          rawText: pastedText.trim(),
          fileName: 'Pasted Statement Text',
        },
        options
      );
    }
  };

  const handleSelectSample = (sample: SampleStatement) => {
    onParse(
      {
        rawText: sample.rawText,
        fileName: `${sample.title}.txt`,
      },
      {
        customInstructions: customInstructions.trim(),
        autoCategorize,
        provider,
        openaiApiKey: openaiKey.trim(),
      }
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Tab Navigation */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex space-x-1 sm:space-x-2">
          <button
            onClick={() => setActiveTab('upload')}
            id="tab-upload-pdf"
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload PDF Statement</span>
          </button>
          <button
            onClick={() => setActiveTab('samples')}
            id="tab-sample-statements"
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'samples'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Sample Bank Statements</span>
            <span className="hidden md:inline px-1.5 py-0.2 bg-indigo-50 text-indigo-700 text-[10px] rounded font-bold border border-indigo-100">
              Instant
            </span>
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            id="tab-paste-text"
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'paste'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Paste Raw Text</span>
          </button>
        </div>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          id="btn-toggle-advanced-rules"
          className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-slate-100 font-medium"
        >
          <Sliders className="w-3.5 h-3.5 text-slate-400" />
          <span>{showAdvanced ? 'Hide Configuration' : 'Configuration'}</span>
        </button>
      </div>

      {/* Advanced Rules Drawer */}
      {showAdvanced && (
        <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-600" />
              Parsing & Model Configuration
            </h4>
            <span className="text-[11px] text-slate-400">Fine-tune extraction criteria</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Custom Instructions */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700">
                Custom Extraction Prompt / Rules
              </label>
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="e.g. 'Categorize all Amazon orders under Office Supplies' or 'Only extract transactions from May 2024 onwards'..."
                className="w-full h-20 p-2.5 bg-white rounded-lg border border-slate-200 text-slate-800 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
              />
            </div>

            {/* Provider & Keys */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700 flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-slate-400" />
                  AI Engine
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProvider('gemini')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      provider === 'gemini' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    Gemini 3.7 Flash
                  </button>
                  <button
                    type="button"
                    onClick={() => setProvider('openai')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      provider === 'openai' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    OpenAI GPT-4o
                  </button>
                </div>
              </div>

              {provider === 'openai' ? (
                <div className="space-y-1">
                  <span className="text-xs text-slate-700 font-medium">OpenAI API Key</span>
                  <input
                    type="password"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="Enter sk-... API Key"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-700">
                    <p className="font-bold mb-0.5">Status</p>
                    <p className="text-blue-600 leading-relaxed text-[11px]">
                      Your API key is used only for this session and is not stored on our servers.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-700 flex items-start gap-2">
                  <Shield className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-blue-800">Built-in AI Vision Active:</span>
                    <p className="text-[11px] text-blue-600 leading-relaxed mt-0.5">
                      Direct visual PDF processing extracts layout, dates, and amounts without losing multi-line merchant context.
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoCategorize}
                    onChange={(e) => setAutoCategorize(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-medium text-slate-700 text-xs">
                    Auto-categorize transactions (Dining, Groceries, Travel, etc.)
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Tab Content */}
      {activeTab === 'upload' && (
        <div className="space-y-4">
          {validationError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold">Upload Error: </span>
                {validationError}
              </div>
            </div>
          )}

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 bg-white ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50/40 scale-[1.005]'
                : selectedFile
                ? 'border-indigo-400 bg-indigo-50/20'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-xs'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
              id="pdf-file-input"
            />

            {selectedFile ? (
              <div className="flex flex-col items-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
                  <FileText className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedFile.file.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    File uploaded successfully ({(selectedFile.file.size / 1024).toFixed(0)} KB)
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready for extraction
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-3">
                <div className="text-slate-400 mb-1">
                  <UploadCloud className="w-10 h-10 mx-auto" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Upload your PDF bank or credit card statement
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Drag and drop or browse • Chase, Amex, Wells Fargo, BoA, Citi, Apple Card
                  </p>
                </div>
                <button
                  type="button"
                  id="btn-browse-pdf"
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition-colors"
                >
                  Browse File
                </button>
              </div>
            )}
          </div>

          {/* Action trigger button */}
          {selectedFile && (
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                id="btn-start-parsing"
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-md shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-white" />
                <span>Parse Statement with AI</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Paste Statement Tab */}
      {activeTab === 'paste' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>Paste Statement OCR Text:</span>
              <span className="text-[11px] text-slate-400">{pastedText.length} characters</span>
            </label>
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              id="textarea-pasted-statement"
              placeholder="Paste raw bank statement rows here... (e.g. 05/12 STARBUCKS COFFEE $12.50 ...)"
              className="w-full h-56 p-3.5 bg-white rounded-2xl border border-slate-200 font-mono text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none shadow-xs"
            />
          </div>

          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setPastedText('')}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Clear Text
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || !pastedText.trim()}
              id="btn-parse-pasted-text"
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-md shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>Parse Statement Text</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Samples Tab */}
      {activeTab === 'samples' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium">
              Select a pre-loaded sample statement to test extraction and Excel export instantly:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SAMPLE_STATEMENTS.map((sample) => (
              <div
                key={sample.id}
                onClick={() => !isLoading && handleSelectSample(sample)}
                id={`sample-card-${sample.id}`}
                className="group relative p-5 rounded-2xl border border-slate-200 bg-white hover:border-indigo-500 hover:shadow-md hover:shadow-indigo-50/50 transition-all cursor-pointer text-left flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-slate-100 text-slate-700 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors">
                      {sample.badge}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">{sample.accountType}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {sample.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {sample.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span>Extract & Generate Report</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading Progress Overlay */}
      {isLoading && (
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4 border border-slate-200 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-600 rounded-lg text-white">
                <Sparkles className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Processing Statement with AI</h4>
                <p className="text-xs text-slate-500">{loadingStep || 'Analyzing layout...'}</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-full border border-indigo-100">
              In Progress
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-indigo-600 h-1.5 rounded-full animate-pulse w-3/4 transition-all duration-500" />
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span>Reading pages</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span>Multi-line merge</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span>Structuring Excel</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
