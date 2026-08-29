export interface SeoPageConfig {
  slug: string;
  path: string;
  navTitle: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  badge: string;
  badgeColor?: string;
  h1: string;
  subheadline: string;
  category: 'finance' | 'ocr' | 'business' | 'document';
  uploadTitle: string;
  uploadSubtitle: string;
  fileAcceptLabel: string;
  features: Array<{
    title: string;
    description: string;
    iconName: 'Sparkles' | 'ShieldCheck' | 'FileSpreadsheet' | 'Scan' | 'Receipt' | 'CreditCard' | 'CheckCircle';
  }>;
  howItWorksSteps: Array<{
    step: number;
    title: string;
    description: string;
  }>;
  deepDiveTitle: string;
  deepDiveSubtitle: string;
  comparisonPoints: Array<string>;
  sampleTableColumns: Array<string>;
  sampleTableRows: Array<Record<string, string>>;
  faqs: Array<{
    q: string;
    a: string;
  }>;
  relatedSlugs: Array<string>;
}

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  'bank-statement-pdf-to-excel': {
    slug: 'bank-statement-pdf-to-excel',
    path: '/bank-statement-pdf-to-excel',
    navTitle: 'Bank Statement to Excel',
    metaTitle: 'Free Bank Statement to Excel Converter (.xlsx) - AI OCR Parser',
    metaDescription: 'Convert PDF bank statements from Chase, Bank of America, Wells Fargo & more into clean, structured Excel spreadsheets (.xlsx). Free, instant, and private.',
    keywords: 'bank statement to excel, convert bank statement pdf to excel free, chase bank statement to excel, bank statement ocr converter, pdf bank statement to xlsx, convert bank pdf to spreadsheet',
    badge: 'High-Precision Financial OCR',
    badgeColor: 'emerald',
    h1: 'Free Bank Statement PDF to Excel Converter',
    subheadline: 'Accurately convert checking, savings, and commercial bank statements into audit-ready Excel spreadsheets with automatic debit/credit separation and description reconstruction.',
    category: 'finance',
    uploadTitle: 'Upload Bank Statement PDF',
    uploadSubtitle: 'Supports Chase, BoA, Wells Fargo, Citi, Amex, Capital One, Barclays, Credit Unions & international bank PDFs.',
    fileAcceptLabel: 'PDF, Scanned Statement, PNG, JPG (up to 25MB)',
    features: [
      {
        title: 'Multi-Line Description Merging',
        description: 'Banks frequently split merchant memos and wire references across 2–4 rows. AI spatial parsing joins them into single clean line items.',
        iconName: 'Sparkles',
      },
      {
        title: 'Debits (+) & Credits (-) Separation',
        description: 'Automatically formats withdrawals as positive values and deposits/credits as negative amounts for standardized accounting workflows.',
        iconName: 'ShieldCheck',
      },
      {
        title: 'Standardized YYYY-MM-DD Dates',
        description: 'Detects statement period years and normalizes shorthand dates (e.g., "01/15", "Jan 15") into standard ISO dates for easy pivot tables.',
        iconName: 'FileSpreadsheet',
      },
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Upload Bank Statement PDF',
        description: 'Drag and drop your checking or savings statement PDF or scanned image. No registration or credit card required.',
      },
      {
        step: 2,
        title: 'Multimodal AI Identifies Table Structure',
        description: 'Our neural model parses irregular transaction grids, separates balance summaries from line items, and calculates net totals.',
      },
      {
        step: 3,
        title: 'Download Ready .xlsx File',
        description: 'Get an Excel file formatted with accounting number styles, category tags, and sanitization against spreadsheet injection.',
      },
    ],
    deepDiveTitle: 'Why Bank Statements Break Traditional PDF Converters',
    deepDiveSubtitle: 'Most basic OCR tools scramble bank statements because banks do not use standard table borders.',
    comparisonPoints: [
      'Joined Merchant Names: Airline ticket numbers, branch codes, and wire references are preserved in a single cell.',
      'Summary vs. Transactions: Header metadata (account numbers, beginning/ending balances) is separated from line items.',
      'Multi-Page Continuity: Seamlessly connects transactions that carry over across multiple pages without repeating table headers.',
      'Formula Injection Protection: All cells starting with =, +, -, or @ are sanitized to prevent Excel security warnings.',
    ],
    sampleTableColumns: ['Date', 'Description', 'Category', 'Amount ($)', 'Balance ($)'],
    sampleTableRows: [
      { 'Date': '2024-01-05', 'Description': 'WHOLE FOODS MARKET #1024 AUSTIN TX', 'Category': 'Groceries', 'Amount ($)': '64.80', 'Balance ($)': '4,280.20' },
      { 'Date': '2024-01-12', 'Description': 'SHELL OIL 57442144 SAN FRANCISCO CA', 'Category': 'Transportation', 'Amount ($)': '42.50', 'Balance ($)': '4,237.70' },
      { 'Date': '2024-01-15', 'Description': 'PAYROLL DIRECT DEPOSIT ACME CORP', 'Category': 'Income', 'Amount ($)': '-3,250.00', 'Balance ($)': '7,487.70' },
      { 'Date': '2024-01-20', 'Description': 'ELECTRIC & GAS UTILITY AUTO-PAY', 'Category': 'Utilities', 'Amount ($)': '115.40', 'Balance ($)': '7,372.30' },
    ],
    faqs: [
      {
        q: 'Which banks are supported?',
        a: 'Our converter is bank-agnostic and tested with statements from Chase, Bank of America, Wells Fargo, Citibank, Capital One, US Bank, PNC, TD Bank, Barclays, HSBC, Navy Federal, and hundreds of regional credit unions worldwide.',
      },
      {
        q: 'How does it handle statements with no year on transaction dates?',
        a: 'The AI extracts the statement period dates from the document header (e.g., "Statement Period: Dec 15, 2023 - Jan 14, 2024") and assigns the correct year to each transaction even across year boundaries.',
      },
      {
        q: 'Is my financial data stored on your servers?',
        a: 'No. We enforce a strict Zero Data Retention policy. Statements are processed in volatile memory and immediately wiped once the conversion is delivered.',
      },
      {
        q: 'Can I import the generated Excel file into QuickBooks or Xero?',
        a: 'Yes. The resulting .xlsx file follows standardized column headers (Date, Description, Category, Amount) compatible with QuickBooks Online, Xero, Wave, and Sage import wizards.',
      },
    ],
    relatedSlugs: ['credit-card-statement-to-excel', 'scanned-pdf-to-excel', 'invoice-pdf-to-excel'],
  },

  'credit-card-statement-to-excel': {
    slug: 'credit-card-statement-to-excel',
    path: '/credit-card-statement-to-excel',
    navTitle: 'Credit Card to Excel',
    metaTitle: 'Free Credit Card Statement to Excel Converter - Amex, Chase, Citi',
    metaDescription: 'Convert PDF credit card statements (Amex, Chase, Discover, Apple Card, Citi) into Excel (.xlsx) spreadsheets with transaction categorizations and reward tracking.',
    keywords: 'credit card statement to excel, convert amex statement to excel, chase credit card pdf to excel, apple card statement to csv xlsx, credit card transaction parser, convert credit card pdf',
    badge: 'Card Statement Specialist',
    badgeColor: 'indigo',
    h1: 'Free Credit Card Statement to Excel Converter',
    subheadline: 'Extract credit card transactions, rewards points, interest fees, and vendor charges from American Express, Chase, Apple Card, Citi, and Discover statements into structured Excel tables.',
    category: 'finance',
    uploadTitle: 'Upload Credit Card Statement PDF',
    uploadSubtitle: 'Compatible with Amex, Chase Sapphire/Freedom, Citi, Capital One Venture, Apple Card, Discover, and store credit cards.',
    fileAcceptLabel: 'PDF, e-Statement, Scanned Bill, JPG, PNG',
    features: [
      {
        title: 'Foreign Transaction & Fee Isolation',
        description: 'Distinguishes between purchases, cash advances, foreign transaction fees, annual card fees, and late payment charges.',
        iconName: 'CreditCard',
      },
      {
        title: 'Payments & Credits Formatting',
        description: 'Auto-detects statement credits, merchant refunds, and monthly bill payments as negative adjustments.',
        iconName: 'CheckCircle',
      },
      {
        title: 'Cardholder & Card Sub-Accounts',
        description: 'For business or family credit accounts, parses sub-cardholder line items and assigns charges to each card ending number.',
        iconName: 'Sparkles',
      },
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Upload Monthly Card PDF',
        description: 'Select your electronic statement or scanned bill. Multi-page statements with hundreds of transactions are supported.',
      },
      {
        step: 2,
        title: 'Smart Categorization & Normalization',
        description: 'The AI classifies items into Groceries, Dining, Travel, Software, Healthcare, and Utilities with clean merchant titles.',
      },
      {
        step: 3,
        title: 'Export to Excel (.xlsx) / CSV',
        description: 'Open in Microsoft Excel, Google Sheets, or Apple Numbers to filter monthly spend and track card reward tiers.',
      },
    ],
    deepDiveTitle: 'Optimized for Credit Card Statements with Dual Columns & Complex Sub-totals',
    deepDiveSubtitle: 'Credit card bills often arrange charges by cardholder or purchase category across multiple columnar grids.',
    comparisonPoints: [
      'Cardholder Grouping: Identifies which authorized user made each transaction.',
      'Pending vs. Posted Separation: Filters out promotional boilerplate, interest calculation tables, and rewards summaries.',
      'Merchant Cleaner: Converts cryptic merchant strings like "AMZN MKTP US*2B9X" into recognizable names.',
      'Instant Pivot-Table Readiness: Every column contains normalized data types for fast chart creation.',
    ],
    sampleTableColumns: ['Date', 'Merchant / Description', 'Category', 'Card User', 'Amount ($)'],
    sampleTableRows: [
      { 'Date': '2024-02-02', 'Merchant / Description': 'DELTA AIR LINES 0062348912', 'Category': 'Travel', 'Card User': 'Main Card (...4012)', 'Amount ($)': '412.30' },
      { 'Date': '2024-02-04', 'Merchant / Description': 'STARBUCKS STORE 10482 SEATTLE WA', 'Category': 'Dining', 'Card User': 'Authorized (...8910)', 'Amount ($)': '8.75' },
      { 'Date': '2024-02-08', 'Merchant / Description': 'APPLE.COM/BILL MONTHLY ICLOUD', 'Category': 'Subscriptions', 'Card User': 'Main Card (...4012)', 'Amount ($)': '9.99' },
      { 'Date': '2024-02-15', 'Merchant / Description': 'AUTOPAY PAYMENT THANK YOU', 'Category': 'Payment', 'Card User': 'System', 'Amount ($)': '-1,240.00' },
    ],
    faqs: [
      {
        q: 'Does it work with American Express multi-page PDF statements?',
        a: 'Yes. American Express statements with multiple cardmembers and sub-sections (Charges, Payments, Fees) are parsed and aggregated into a single unified table.',
      },
      {
        q: 'Can I parse Apple Card PDF statements from the Wallet app?',
        a: 'Yes. Upload your monthly Apple Card PDF directly and it will extract all transactions with merchant categories and cash back records.',
      },
      {
        q: 'How does it classify merchant expenses?',
        a: 'Gemini AI examines both the raw billing string and contextual patterns to assign standard accounting categories such as Dining, Travel, Supplies, Software, and Automotive.',
      },
    ],
    relatedSlugs: ['bank-statement-pdf-to-excel', 'invoice-pdf-to-excel', 'scanned-pdf-to-excel'],
  },

  'scanned-pdf-to-excel': {
    slug: 'scanned-pdf-to-excel',
    path: '/scanned-pdf-to-excel',
    navTitle: 'Scanned PDF to Excel',
    metaTitle: 'Free Scanned PDF to Excel Converter with OCR - High Accuracy AI',
    metaDescription: 'Convert scanned PDF documents, physical papers, photocopies, and receipt photos into editable Microsoft Excel spreadsheets (.xlsx) with AI OCR vision.',
    keywords: 'scanned pdf to excel, pdf ocr to excel, convert scanned pdf to xlsx free, image to excel converter, photo to spreadsheet ocr, scan receipt to excel',
    badge: 'Neural Multimodal OCR Engine',
    badgeColor: 'purple',
    h1: 'Free Scanned PDF to Excel Converter (AI OCR)',
    subheadline: 'Turn physical paperwork, skewed smartphone photos, photocopied ledgers, and scanned PDFs into clean Microsoft Excel tables with spatial vision OCR.',
    category: 'ocr',
    uploadTitle: 'Upload Scanned PDF or Image',
    uploadSubtitle: 'Accepts scanned PDFs, multi-page TIFFs, PNGs, and camera snapshots with rotated or skewed text.',
    fileAcceptLabel: 'Scanned PDF, PNG, JPG, WebP, Camera Photos',
    features: [
      {
        title: 'Deskew & Rotation Compensation',
        description: 'Multimodal vision models read skewed tables, tilted phone photographs, and low-contrast printer output effortlessly.',
        iconName: 'Scan',
      },
      {
        title: 'Tabular Border Reconstruction',
        description: 'Detects implicit column alignments even when horizontal or vertical grid lines are faint, faded, or completely missing.',
        iconName: 'Sparkles',
      },
      {
        title: 'Number & Currency Sanitization',
        description: 'Eliminates common optical misreads like confusing "0" with "O" or "1" with "l" in financial digit columns.',
        iconName: 'CheckCircle',
      },
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Upload Scanned File or Photo',
        description: 'Drop any scanned contract, ledger, receipt, or photocopied bank statement up to 25MB.',
      },
      {
        step: 2,
        title: 'Computer Vision Optical Processing',
        description: 'The neural vision pipeline detects bounding boxes, extracts tabular arrays, and reconstructs numerical cells.',
      },
      {
        step: 3,
        title: 'Download Structured .xlsx Spreadsheet',
        description: 'Review the editable table in your browser, modify any cell in real time, and download as Excel or CSV.',
      },
    ],
    deepDiveTitle: 'Next-Generation Spatial AI vs. Legacy OCR (Tesseract / ABBYY)',
    deepDiveSubtitle: 'Traditional OCR looks at characters in isolation. Multimodal Gemini looks at the visual layout and understands context.',
    comparisonPoints: [
      'Understands Context: Knows "$1,000.00" is a dollar figure, not "$1.OOO.OO".',
      'No Template Setup: You do not need to draw bounding boxes or build regex schemas.',
      'Handles Mobile Photos: Shadows, folds, and camera angles do not corrupt column detection.',
      'Instant Browser Preview: Edit rows and columns directly before downloading your spreadsheet.',
    ],
    sampleTableColumns: ['Item #', 'Description / SKU', 'Qty', 'Unit Price ($)', 'Total ($)'],
    sampleTableRows: [
      { 'Item #': '001', 'Description / SKU': 'INDUSTRIAL BALL BEARING 20MM (SCANNED)', 'Qty': '10', 'Unit Price ($)': '14.50', 'Total ($)': '145.00' },
      { 'Item #': '002', 'Description / SKU': 'HYDRAULIC VALVE REPAIR KIT A-4', 'Qty': '2', 'Unit Price ($)': '89.00', 'Total ($)': '178.00' },
      { 'Item #': '003', 'Description / SKU': 'SHIPPING & HANDLING FREIGHT', 'Qty': '1', 'Unit Price ($)': '35.00', 'Total ($)': '35.00' },
    ],
    faqs: [
      {
        q: 'Can it convert photos taken with a smartphone?',
        a: 'Yes. You can upload direct photo files (JPG, PNG, HEIC converted, WebP). The AI compensates for lighting variations and slight paper curves.',
      },
      {
        q: 'What resolution is recommended for scanned PDFs?',
        a: '200 to 300 DPI is ideal, but our vision models can process lower resolutions and photocopied faxes with high character fidelity.',
      },
      {
        q: 'Is there a limit on how many scanned pages I can convert?',
        a: 'There are no artificial paywalls or limits. You can process single-page receipts or multi-page scanned batches completely free.',
      },
    ],
    relatedSlugs: ['invoice-pdf-to-excel', 'bank-statement-pdf-to-excel', 'credit-card-statement-to-excel'],
  },

  'invoice-pdf-to-excel': {
    slug: 'invoice-pdf-to-excel',
    path: '/invoice-pdf-to-excel',
    navTitle: 'Invoice PDF to Excel',
    metaTitle: 'Free Invoice PDF to Excel Converter - Extract Line Items & Totals',
    metaDescription: 'Convert PDF vendor invoices, utility bills, and receipts into structured Excel spreadsheets (.xlsx). Extract line items, tax, invoice numbers, and vendor details.',
    keywords: 'invoice pdf to excel, convert invoice to spreadsheet, extract invoice data to excel free, receipt to excel ocr, vendor bill to xlsx converter, accounts payable pdf parser',
    badge: 'Accounts Payable & Billing',
    badgeColor: 'amber',
    h1: 'Free Invoice & Receipt PDF to Excel Converter',
    subheadline: 'Extract line items, quantities, unit prices, tax amounts, PO numbers, and vendor information from PDF invoices into structured Excel spreadsheets.',
    category: 'business',
    uploadTitle: 'Upload Invoice or Receipt PDF',
    uploadSubtitle: 'Supports supplier invoices, contractor bills, Amazon business receipts, utility bills, and purchase orders.',
    fileAcceptLabel: 'Invoice PDF, Scanned Bill, JPG, PNG',
    features: [
      {
        title: 'Line-Item Table Extraction',
        description: 'Isolates individual product rows, SKUs, descriptions, quantities, unit rates, discounts, and extended line totals.',
        iconName: 'Receipt',
      },
      {
        title: 'Header & Tax Metadata Isolation',
        description: 'Pulls Invoice #, PO #, Due Date, Vendor Name, Tax ID, Subtotal, Sales Tax, and Grand Total cleanly.',
        iconName: 'Sparkles',
      },
      {
        title: 'ERP & Accounting Export Ready',
        description: 'Formatted for immediate batch import into ERP systems, QuickBooks, Xero, Netsuite, or Excel financial models.',
        iconName: 'FileSpreadsheet',
      },
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Upload Invoice or Receipt',
        description: 'Drop single or multi-page vendor bills, contractor receipts, or utility invoices in PDF or image format.',
      },
      {
        step: 2,
        title: 'AI Itemizes Billing Components',
        description: 'The neural engine maps line items, tax breakdown, shipping charges, and payment remittance information.',
      },
      {
        step: 3,
        title: 'Export to Excel (.xlsx)',
        description: 'Download clean, calculated spreadsheets with verified column sums and accounting formatting.',
      },
    ],
    deepDiveTitle: 'Eliminate Manual Accounts Payable Data Entry',
    deepDiveSubtitle: 'Manual invoice transcription is error-prone and takes hours. AI automated extraction takes seconds.',
    comparisonPoints: [
      'Handles Varied Invoice Formats: Works on invoices from thousands of vendors without custom templates.',
      'Discount & Tax Itemization: Separates state/local taxes, shipping fees, and promotional discounts.',
      'Multi-Page Purchase Orders: Captures all continuous line items without truncation.',
      'Zero Software Installation: Runs directly in your modern web browser with zero setup.',
    ],
    sampleTableColumns: ['Invoice #', 'Date', 'Description / Item', 'Qty', 'Unit Price ($)', 'Line Total ($)'],
    sampleTableRows: [
      { 'Invoice #': 'INV-2024-8891', 'Date': '2024-03-01', 'Description / Item': 'CLOUD HOSTING SERVER - ENTERPRISE TIER', 'Qty': '1', 'Unit Price ($)': '350.00', 'Line Total ($)': '350.00' },
      { 'Invoice #': 'INV-2024-8891', 'Date': '2024-03-01', 'Description / Item': 'DEDICATED IP ADDRESS ADD-ON', 'Qty': '5', 'Unit Price ($)': '10.00', 'Line Total ($)': '50.00' },
      { 'Invoice #': 'INV-2024-8891', 'Date': '2024-03-01', 'Description / Item': 'PREMIUM 24/7 SLA TECHNICAL SUPPORT', 'Qty': '1', 'Unit Price ($)': '95.00', 'Line Total ($)': '95.00' },
      { 'Invoice #': 'INV-2024-8891', 'Date': '2024-03-01', 'Description / Item': 'STATE SALES TAX (8.25%)', 'Qty': '1', 'Unit Price ($)': '40.84', 'Line Total ($)': '40.84' },
    ],
    faqs: [
      {
        q: 'Can this convert restaurant and retail receipts to Excel?',
        a: 'Yes. Upload photos or scans of physical receipts (fuel, meals, office supplies) and it will extract the date, vendor, itemized lines, tip, and total.',
      },
      {
        q: 'Does it calculate tax and subtotal breakdowns automatically?',
        a: 'Yes. The system parses subtotal, taxes, shipping, discounts, and total amount paid as separate identifiable fields.',
      },
      {
        q: 'Can I copy the extracted table to Google Sheets?',
        a: 'Yes. You can download as .xlsx or copy directly from the browser table into any Google Sheet or Microsoft Excel workbook.',
      },
    ],
    relatedSlugs: ['bank-statement-pdf-to-excel', 'scanned-pdf-to-excel', 'credit-card-statement-to-excel'],
  },
};

export const DEFAULT_PAGE_SLUG = 'bank-statement-pdf-to-excel';
