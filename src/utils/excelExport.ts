import * as XLSX from 'xlsx';
import { ParsedStatementResult, Transaction } from '../types';

/**
 * Sanitizes cell values to prevent CSV and Spreadsheet Formula Injection (CWE-1236).
 * Prepends a single quote if the text starts with formula triggers (=, +, -, @, \t, \r, |, %)
 */
export function sanitizeFormulaInjection(value: string | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.length === 0) return '';
  
  // Characters that spreadsheet engines (Excel, Google Sheets, LibreOffice) interpret as formula or command starters
  const formulaPrefixes = ['=', '+', '-', '@', '\t', '\r', '|', '%'];
  if (formulaPrefixes.some((prefix) => str.startsWith(prefix))) {
    return `'${str}`;
  }
  return str;
}

export function exportTransactionsToExcel(
  result: ParsedStatementResult,
  filteredTransactions?: Transaction[],
  fileName = 'statement_export.xlsx'
) {
  const transactionsToExport = filteredTransactions || result.transactions;

  // 1. Transactions Worksheet with sanitized string inputs
  const transactionRows = transactionsToExport.map((t, idx) => ({
    '#': idx + 1,
    'Date': sanitizeFormulaInjection(t.date),
    'Description': sanitizeFormulaInjection(t.description),
    'Category': sanitizeFormulaInjection(t.category || 'Uncategorized'),
    'Type': sanitizeFormulaInjection(t.type.toUpperCase()),
    'Amount ($)': Number(t.amount.toFixed(2)),
    'Original Raw Text': sanitizeFormulaInjection(t.originalDescription || ''),
    'Notes': sanitizeFormulaInjection(t.notes || ''),
  }));

  const wb = XLSX.utils.book_new();
  const wsTransactions = XLSX.utils.json_to_sheet(transactionRows);

  // Set column widths for readability
  wsTransactions['!cols'] = [
    { wch: 5 },  // #
    { wch: 14 }, // Date
    { wch: 40 }, // Description
    { wch: 18 }, // Category
    { wch: 12 }, // Type
    { wch: 14 }, // Amount
    { wch: 35 }, // Original Raw Text
    { wch: 25 }, // Notes
  ];

  XLSX.utils.book_append_sheet(wb, wsTransactions, 'Transactions');

  // 2. Summary & Statement Info Worksheet
  const totalDebits = transactionsToExport
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);
  const totalCredits = transactionsToExport
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + t.amount, 0);
  const netAmount = totalDebits + totalCredits;

  const summaryData = [
    ['STATEMENT PARSE SUMMARY'],
    ['Institution / Bank', sanitizeFormulaInjection(result.institutionName || 'Unknown Bank')],
    ['Account Type', sanitizeFormulaInjection(result.accountType || 'Statement')],
    ['Account Number', result.accountNumberLast4 ? `**** ${result.accountNumberLast4}` : 'N/A'],
    ['Statement Period', `${sanitizeFormulaInjection(result.statementPeriod?.startDate || 'N/A')} to ${sanitizeFormulaInjection(result.statementPeriod?.endDate || 'N/A')}`],
    ['Currency', sanitizeFormulaInjection(result.currency || 'USD')],
    ['Export Timestamp', new Date().toISOString()],
    [''],
    ['METRICS', 'AMOUNT ($)'],
    ['Total Purchases / Charges', Number(totalDebits.toFixed(2))],
    ['Total Payments & Credits', Number(totalCredits.toFixed(2))],
    ['Net Transaction Total', Number(netAmount.toFixed(2))],
    ['Total Transaction Count', transactionsToExport.length],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 30 }, { wch: 25 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  // 3. Category Breakdown Worksheet
  const categoryMap: Record<string, { count: number; total: number }> = {};
  transactionsToExport.forEach((t) => {
    const cat = t.category || 'Uncategorized';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { count: 0, total: 0 };
    }
    categoryMap[cat].count += 1;
    categoryMap[cat].total += t.amount;
  });

  const categoryRows = Object.entries(categoryMap)
    .sort((a, b) => Math.abs(b[1].total) - Math.abs(a[1].total))
    .map(([cat, data]) => ({
      'Category': sanitizeFormulaInjection(cat),
      'Transaction Count': data.count,
      'Total Amount ($)': Number(data.total.toFixed(2)),
      'Share of Purchases (%)': totalDebits > 0 && data.total > 0
        ? Number(((data.total / totalDebits) * 100).toFixed(1))
        : 0,
    }));

  const wsCategories = XLSX.utils.json_to_sheet(categoryRows);
  wsCategories['!cols'] = [{ wch: 25 }, { wch: 18 }, { wch: 18 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsCategories, 'Category Breakdown');

  // Write file
  XLSX.writeFile(wb, fileName);
}

export function exportTransactionsToCSV(
  transactions: Transaction[],
  fileName = 'statement_transactions.csv'
) {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Notes'];
  const rows = transactions.map((t) => {
    const safeDesc = sanitizeFormulaInjection(t.description || '').replace(/"/g, '""');
    const safeCategory = sanitizeFormulaInjection(t.category || '').replace(/"/g, '""');
    const safeType = sanitizeFormulaInjection(t.type || '').replace(/"/g, '""');
    const safeNotes = sanitizeFormulaInjection(t.notes || '').replace(/"/g, '""');
    const safeDate = sanitizeFormulaInjection(t.date || '').replace(/"/g, '""');

    return [
      `"${safeDate}"`,
      `"${safeDesc}"`,
      `"${safeCategory}"`,
      `"${safeType}"`,
      t.amount.toFixed(2),
      `"${safeNotes}"`,
    ];
  });

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTransactionsToJSON(
  result: ParsedStatementResult,
  fileName = 'statement_parsed.json'
) {
  const jsonStr = JSON.stringify(result, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
