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

  // 1. Transactions Worksheet with sanitized string inputs (Date, Description, Amount, Raw Text, Notes)
  const transactionRows = transactionsToExport.map((t, idx) => ({
    '#': idx + 1,
    'Date': sanitizeFormulaInjection(t.date),
    'Description': sanitizeFormulaInjection(t.description),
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
    { wch: 45 }, // Description
    { wch: 16 }, // Amount ($)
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

  // Write file
  XLSX.writeFile(wb, fileName);
}

export function exportTransactionsToCSV(
  transactions: Transaction[],
  fileName = 'statement_transactions.csv'
) {
  const headers = ['Date', 'Description', 'Amount', 'Notes'];
  const rows = transactions.map((t) => {
    const safeDesc = sanitizeFormulaInjection(t.description || '').replace(/"/g, '""');
    const safeNotes = sanitizeFormulaInjection(t.notes || '').replace(/"/g, '""');
    const safeDate = sanitizeFormulaInjection(t.date || '').replace(/"/g, '""');

    return [
      `"${safeDate}"`,
      `"${safeDesc}"`,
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
