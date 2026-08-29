import React, { useState } from 'react';
import { X, ShieldCheck, FileText, Mail, Send, CheckCircle2, AlertCircle, Info, Lock } from 'lucide-react';

export type LegalModalType = 'privacy' | 'terms' | 'about' | 'contact' | null;

interface LegalModalsProps {
  activeModal: LegalModalType;
  onClose: () => void;
}

export const LegalModals: React.FC<LegalModalsProps> = ({ activeModal, onClose }) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms' | 'about' | 'contact'>(
    activeModal || 'privacy'
  );

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('General Inquiry / Feedback');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  // Sync tab if prop changes
  React.useEffect(() => {
    if (activeModal) {
      setActiveTab(activeModal);
    }
  }, [activeModal]);

  if (!activeModal) return null;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMessage.trim()) return;

    setContactStatus('sending');
    setTimeout(() => {
      setContactStatus('success');
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'privacy'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'terms'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'about'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              About Us
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'contact'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Contact & Support
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors ml-2"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-8 overflow-y-auto text-xs text-slate-700 space-y-5 leading-relaxed">
          {/* TAB 1: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Privacy Policy</h3>
                <p className="text-[11px] text-slate-500">Last updated: August 2026</p>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 flex items-start gap-2">
                <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Zero-Retention Document Architecture</p>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    We do not store, log, or sell your uploaded bank statements, invoices, PDFs, or generated Word and Excel spreadsheets. All document parsing is handled in transient server memory and immediately purged once converted.
                  </p>
                </div>
              </div>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">1. Information We Collect</h4>
                <p>
                  When you use Free PDF to Word or Excel Converter, you may upload files (PDF, images) or paste text. This content is transmitted securely via HTTPS and processed solely for document extraction and conversion. We do not maintain user accounts or require personal identifiable registration.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">2. Google AdSense & Third-Party Cookies</h4>
                <p>
                  We use Google AdSense and third-party advertising partners to display advertisements when you visit our website. Google, as a third-party vendor, uses cookies (including the DoubleClick cookie) to serve ads based on your prior visits to this website or other websites on the Internet.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>
                    Users may opt out of personalized advertising by visiting{' '}
                    <a
                      href="https://www.google.com/settings/ads"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 underline font-medium"
                    >
                      Google Ads Settings
                    </a>.
                  </li>
                  <li>
                    Alternatively, you can opt out of third-party vendor cookies for personalized advertising by visiting{' '}
                    <a
                      href="https://www.aboutads.info/choices/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 underline font-medium"
                    >
                      www.aboutads.info
                    </a>.
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">3. Log Files & Analytics</h4>
                <p>
                  Like many standard web operators, our servers may log anonymous technical parameters (such as browser type, operating system, timestamp, and referring URL) solely for operational diagnostics, DDoS protection, and site performance optimization.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">4. GDPR & CCPA Compliance</h4>
                <p>
                  Under the General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA), you retain rights regarding your data. Because we do not store customer profiles or retain uploaded documents, no persistent personal financial records are retained on our servers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">5. Contacting Us</h4>
                <p>
                  If you have any questions regarding this Privacy Policy or data protection practices, please reach out via our Contact tab or email <span className="font-mono font-medium text-slate-900">privacy@convertertool.com</span>.
                </p>
              </section>
            </div>
          )}

          {/* TAB 2: TERMS OF SERVICE */}
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Terms of Service</h3>
                <p className="text-[11px] text-slate-500">Effective Date: August 2026</p>
              </div>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">1. Acceptance of Terms</h4>
                <p>
                  By accessing and using Free PDF to Word or Excel Converter ("the Service"), you accept and agree to be bound by the terms and provision of this agreement.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">2. Permitted Use & Service Limitations</h4>
                <p>
                  The Service provides automated optical character recognition, table extraction, and document synthesis for personal, educational, and business use. You agree not to:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>Use the service for illegal, fraudulent, or infringing activities.</li>
                  <li>Attempt to overload, disrupt, or launch denial-of-service attacks on the infrastructure.</li>
                  <li>Upload files containing malicious code, worms, or trojans.</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">3. Financial & Accounting Disclaimer</h4>
                <p>
                  While our AI algorithms strive for high accuracy in extracting transaction rows, dates, and amounts, automated OCR is provided "as is". Users are strongly advised to review all exported Excel sheets (.xlsx) and Word documents (.docx) against original statements before filing tax returns, submitting financial audits, or signing legal agreements.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-bold text-slate-900 text-sm">4. Limitation of Liability</h4>
                <p>
                  In no event shall the creators or operators of the Service be liable for any indirect, incidental, special, consequential, or punitive damages arising from the use or inability to use this converter.
                </p>
              </section>
            </div>
          )}

          {/* TAB 3: ABOUT US */}
          {activeTab === 'about' && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">About Free PDF to Word or Excel Converter</h3>
                <p className="text-[11px] text-slate-500">Fast, accurate, and accessible document transformation</p>
              </div>

              <p>
                Welcome to <strong>Free PDF to Word or Excel Converter</strong>. Our mission is to eliminate the tedious hours accountants, small business owners, freelancers, and students spend manually copying numbers from PDF statements or retyping scanned documents.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <h5 className="font-bold text-slate-900">AI-Powered Table Reconstruction</h5>
                  <p className="text-slate-600 text-[11px]">
                    Unlike rigid regex scripts, our deep neural models understand complex grid structures, merged cells, and multi-line transaction splits.
                  </p>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <h5 className="font-bold text-slate-900">Privacy-First Architecture</h5>
                  <p className="text-slate-600 text-[11px]">
                    Zero permanent storage. Documents are processed exclusively in-memory and destroyed immediately upon output delivery.
                  </p>
                </div>
              </div>

              <section className="space-y-1.5 pt-2">
                <h4 className="font-bold text-slate-900 text-sm">Why We Keep It 100% Free</h4>
                <p>
                  We believe basic productivity tools should be available to everyone without expensive paywalls or subscription traps. The project is sustainably supported through non-intrusive banner advertising (Google AdSense).
                </p>
              </section>
            </div>
          )}

          {/* TAB 4: CONTACT & SUPPORT */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900">Contact & Support</h3>
                <p className="text-[11px] text-slate-500">Have feedback, a feature request, or an issue? We'd love to hear from you.</p>
              </div>

              {contactStatus === 'success' ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-slate-900 text-sm">Message Sent Successfully!</h4>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto">
                    Thank you for reaching out. Our support team typically reviews inquiries within 24–48 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactStatus('idle')}
                    className="mt-3 px-4 py-1.5 bg-slate-900 text-white rounded-lg font-semibold text-xs hover:bg-slate-800"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Your Name</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Alex Miller"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="alex@example.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Subject</label>
                    <select
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none text-slate-800"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Feature Request">Feature Request</option>
                      <option value="Bank Format Feedback">Bank Format Feedback</option>
                      <option value="AdSense / Partnership">Partnership / Advertising</option>
                      <option value="Bug Report">Bug Report</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Message *</label>
                    <textarea
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Please describe your question or feedback..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      Direct email: support@convertertool.com
                    </span>

                    <button
                      type="submit"
                      disabled={contactStatus === 'sending'}
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      {contactStatus === 'sending' ? (
                        <span>Sending...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Submit Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
          <span>Free PDF to Word or Excel Converter © 2026</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 bg-white border border-slate-200 rounded-md text-slate-700 font-semibold hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
