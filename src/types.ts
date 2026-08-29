export type TransactionType = 'purchase' | 'payment' | 'refund' | 'fee' | 'interest' | 'transfer';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  originalDescription?: string;
  amount: number; // positive = purchase/debit, negative = payment/credit/refund
  type: TransactionType;
  category: string;
  notes?: string;
  confidence?: number;
}

export interface StatementPeriod {
  startDate?: string;
  endDate?: string;
}

export interface StatementSummary {
  institutionName?: string;
  accountType?: string; // 'Credit Card' | 'Checking' | 'Savings' | etc.
  accountNumberLast4?: string;
  statementPeriod?: StatementPeriod;
  currency?: string;
  totalDebits: number; // sum of positive amounts
  totalCredits: number; // sum of negative amounts
  netAmount: number; // net balance change
  openingBalance?: number;
  closingBalance?: number;
}

export interface ParsedStatementResult {
  institutionName?: string;
  accountType?: string;
  accountNumberLast4?: string;
  statementPeriod?: StatementPeriod;
  currency?: string;
  summary: StatementSummary;
  transactions: Transaction[];
  rawText?: string;
  processingTimeMs?: number;
  modelUsed?: string;
  warnings?: string[];
}

export interface SampleStatement {
  id: string;
  title: string;
  issuer: string;
  accountType: string;
  description: string;
  badge: string;
  rawText: string;
  initialTransactions?: Transaction[];
}

export interface ParseOptions {
  customInstructions?: string;
  currencySymbol?: string;
  autoCategorize?: boolean;
  provider?: 'gemini' | 'openai';
  openaiApiKey?: string;
}

export type DocxElementType =
  | 'heading'
  | 'paragraph'
  | 'bullet'
  | 'table'
  | 'quote'
  | 'callout'
  | 'divider';

export interface TextRunItem {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface DocxElement {
  id: string;
  type: DocxElementType;
  text?: string;
  level?: 1 | 2 | 3;
  bold?: boolean;
  italic?: boolean;
  runs?: TextRunItem[];
  tableData?: TableData;
  align?: 'left' | 'center' | 'right' | 'justify';
}

export interface PdfToWordResult {
  title: string;
  author?: string;
  elements: DocxElement[];
  rawMarkdown: string;
  pageCount?: number;
  processingTimeMs: number;
  modelUsed: string;
  originalFileName?: string;
}

