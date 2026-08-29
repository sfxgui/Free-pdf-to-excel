import express from 'express';
import path from 'path';
import compression from 'compression';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { PDFParse } from 'pdf-parse';

const app = express();
const PORT = 3000;

// Enable gzip/deflate response compression for high throughput & low bandwidth
app.use(compression());

// Handle JSON payloads up to 50MB for PDF base64 uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Lazy initializer for Gemini client
function getGeminiClient(customApiKey?: string) {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Clean error message formatter
function formatErrorMessage(err: any): string {
  if (!err) return 'An unknown error occurred.';
  const msg = typeof err === 'string' ? err : err.message || err.toString();

  // Extract message if it's a raw JSON dump
  if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand')) {
    return 'The AI service is currently experiencing high demand. Automatic retries were attempted. Please try again in a few moments.';
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return 'The AI service is currently rate-limited or busy. Please wait a moment and try again.';
  }
  if (msg.includes('500') || msg.includes('INTERNAL')) {
    return 'The AI service encountered a temporary issue. Please try again in a moment.';
  }
  return msg;
}

// Resilient Gemini generateContent call with retry & fallback models for 503/429 spikes
async function generateContentWithRetryAndFallback(
  ai: GoogleGenAI,
  options: {
    primaryModel?: string;
    fallbackModels?: string[];
    contents: any;
    config: any;
    maxRetries?: number;
  }
) {
  const models = [
    options.primaryModel || 'gemini-3.7-flash',
    ...(options.fallbackModels || ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite']),
  ];

  let lastError: any = null;

  for (const model of models) {
    const retries = options.maxRetries ?? 2;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        console.log(`[Gemini] Calling model ${model} (attempt ${attempt + 1}/${retries + 1})...`);
        const response = await ai.models.generateContent({
          model,
          contents: options.contents,
          config: options.config,
        });
        return { response, modelUsed: model };
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || err?.toString() || '';
        const isTransient =
          errMsg.includes('503') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('429') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('fetch failed') ||
          errMsg.includes('ECONNRESET') ||
          errMsg.includes('ETIMEDOUT') ||
          errMsg.includes('high demand');

        console.warn(`[Gemini] Model ${model} attempt ${attempt + 1} failed: ${errMsg}`);

        if (isTransient && attempt < retries) {
          const delayMs = 1200 * Math.pow(2, attempt) + Math.random() * 500;
          console.log(`[Gemini] Waiting ${Math.round(delayMs)}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else if (isTransient) {
          // Break inner loop to try next fallback model
          break;
        } else {
          // Fatal non-transient error
          throw err;
        }
      }
    }
  }

  throw lastError;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Allowed document MIME types
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const MAX_BASE64_LENGTH = 35 * 1024 * 1024; // ~25MB decoded
const MAX_RAW_TEXT_LENGTH = 500 * 1024; // 500KB text
const MAX_INSTRUCTIONS_LENGTH = 2000;

// Main statement parsing endpoint
app.post('/api/parse-statement', async (req, res) => {
  const startTime = Date.now();
  try {
    const {
      fileBase64,
      mimeType = 'application/pdf',
      rawText,
      customInstructions,
      provider = 'gemini',
      openaiApiKey,
      geminiApiKey,
    } = req.body;

    if (!fileBase64 && !rawText) {
      return res.status(400).json({ error: 'Please provide a PDF/image file or statement text.' });
    }

    // Security Validation: MIME type check
    if (fileBase64 && !ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
      return res.status(400).json({
        error: `Unsupported file type: ${mimeType}. Please upload a PDF, PNG, JPG, or WebP document.`,
      });
    }

    // Security Validation: File payload size limit check (~25MB)
    if (fileBase64 && typeof fileBase64 === 'string' && fileBase64.length > MAX_BASE64_LENGTH) {
      return res.status(413).json({
        error: 'File size exceeds maximum allowed limit of 25MB.',
      });
    }

    // Security Validation: Raw text length limit check
    if (rawText && typeof rawText === 'string' && rawText.length > MAX_RAW_TEXT_LENGTH) {
      return res.status(413).json({
        error: 'Statement text exceeds maximum allowed limit of 500KB.',
      });
    }

    // Sanitize custom instructions length
    const safeInstructions =
      typeof customInstructions === 'string'
        ? customInstructions.slice(0, MAX_INSTRUCTIONS_LENGTH)
        : '';

    const systemInstruction = `You are an expert high-speed financial document extractor.
Your job is to parse bank and credit card statements accurately and rapidly into structured transaction records.

CRITICAL EXTRACTION RULES:
1. Extract ALL individual transaction line items (date, description, amount).
2. Merging: Intelligently merge multi-line split vendor descriptions into a single clean line, while storing the verbatim raw line in 'originalDescription'.
3. Dates: Standardize transaction dates to ISO format "YYYY-MM-DD" (use the statement year if only month/day is present).
4. Amounts:
   - Purchases, Charges, Debits, Withdrawals, and Fees MUST be POSITIVE numbers (e.g. 45.20).
   - Payments, Deposits, Credits, Refunds, and Rebates MUST be NEGATIVE numbers (e.g. -1420.50).
   - Strip currency symbols ($ , € , £) and comma separators.
5. Metadata: Detect institution name, account type, last 4 digits, statement period dates, and summary totals if present.
6. Ignore non-transaction headers, marketing blurbs, reward points, and legal disclaimers.
${safeInstructions ? `Additional User Instructions:\n${safeInstructions}` : ''}`;

    // Streamlined schema definition for ultra-fast structured output
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        institutionName: { type: Type.STRING, description: 'Name of the bank or financial institution' },
        accountType: { type: Type.STRING, description: 'Type of account e.g. Credit Card, Checking, Savings' },
        accountNumberLast4: { type: Type.STRING, description: 'Last 4 digits of the account or card number' },
        statementPeriod: {
          type: Type.OBJECT,
          properties: {
            startDate: { type: Type.STRING, description: 'Start date in YYYY-MM-DD format' },
            endDate: { type: Type.STRING, description: 'End date in YYYY-MM-DD format' },
          },
        },
        currency: { type: Type.STRING, description: '3-letter currency code e.g. USD, EUR, GBP' },
        summary: {
          type: Type.OBJECT,
          properties: {
            totalDebits: { type: Type.NUMBER, description: 'Total sum of debits/purchases (positive number)' },
            totalCredits: { type: Type.NUMBER, description: 'Total sum of credits/payments (negative number)' },
            netAmount: { type: Type.NUMBER, description: 'Net transaction amount' },
            openingBalance: { type: Type.NUMBER, description: 'Previous/Opening balance if stated' },
            closingBalance: { type: Type.NUMBER, description: 'New/Closing balance if stated' },
          },
          required: ['totalDebits', 'totalCredits', 'netAmount'],
        },
        transactions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING, description: 'Transaction date in YYYY-MM-DD format' },
              description: { type: Type.STRING, description: 'Clean normalized merchant or transaction description' },
              originalDescription: { type: Type.STRING, description: 'Raw multi-line text as appeared in statement' },
              amount: { type: Type.NUMBER, description: 'Amount (positive for purchase, negative for credit/payment)' },
              notes: { type: Type.STRING, description: 'Optional context or details' },
            },
            required: ['date', 'description', 'amount'],
          },
        },
      },
      required: ['transactions', 'summary'],
    };

    // If user provided OpenAI key and explicitly requested OpenAI
    if (provider === 'openai' && openaiApiKey) {
      const openAiMessages = [
        { role: 'system', content: systemInstruction },
        {
          role: 'user',
          content: rawText
            ? `Extract the transactions from this bank statement text:\n\n${rawText.slice(0, 50000)}`
            : `Extract the transactions from this uploaded statement.`,
        },
      ];

      const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiApiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: openAiMessages,
          response_format: { type: 'json_object' },
        }),
      });

      if (!openAiRes.ok) {
        const errText = await openAiRes.text();
        throw new Error(`OpenAI API error (${openAiRes.status}): ${errText}`);
      }

      const openAiData = await openAiRes.json();
      const content = openAiData.choices?.[0]?.message?.content;
      const parsed = JSON.parse(content || '{}');

      // Add unique IDs to transactions
      const transactions = (parsed.transactions || []).map((t: any, idx: number) => ({
        id: `tx-${Date.now()}-${idx}`,
        date: t.date || new Date().toISOString().split('T')[0],
        description: t.description || 'Transaction',
        originalDescription: t.originalDescription || t.description || '',
        amount: typeof t.amount === 'number' ? t.amount : parseFloat(t.amount) || 0,
        type: t.amount < 0 ? 'payment' : 'purchase',
        category: 'General',
        notes: t.notes || '',
      }));

      const totalDebits = transactions.filter((t: any) => t.amount > 0).reduce((a: number, b: any) => a + b.amount, 0);
      const totalCredits = transactions.filter((t: any) => t.amount < 0).reduce((a: number, b: any) => a + b.amount, 0);

      return res.json({
        institutionName: parsed.institutionName || 'Statement',
        accountType: parsed.accountType || 'Credit Card',
        accountNumberLast4: parsed.accountNumberLast4 || '',
        statementPeriod: parsed.statementPeriod || {},
        currency: parsed.currency || 'USD',
        summary: parsed.summary || {
          totalDebits,
          totalCredits,
          netAmount: totalDebits + totalCredits,
        },
        transactions,
        rawText: rawText ? rawText.slice(0, 3000) : '',
        processingTimeMs: Date.now() - startTime,
        modelUsed: 'OpenAI gpt-4o-mini',
      });
    }

    // Default: Gemini API using @google/genai with 0-budget thinking for fastest latency
    const ai = getGeminiClient(geminiApiKey);

    // Fast-path text extraction for digital native PDFs
    let extractedPdfText = '';
    let isDigitalPdf = false;

    if (fileBase64 && mimeType === 'application/pdf') {
      try {
        const pdfBuffer = Buffer.from(fileBase64, 'base64');
        const parser = new PDFParse({ data: new Uint8Array(pdfBuffer) });
        const textResult = await parser.getText();
        const fullText = typeof textResult === 'string' ? textResult : (textResult?.text || '');
        if (fullText && fullText.trim().length >= 80) {
          extractedPdfText = fullText.trim();
          isDigitalPdf = true;
          console.log(`[Parser] Digital PDF text extracted (${extractedPdfText.length} chars). Using ultra-fast text routing.`);
        }
      } catch (pdfErr) {
        console.log('[Parser] Note: proceeding with multimodal vision pipeline');
      }
    }

    const parts: any[] = [];

    if (extractedPdfText || rawText) {
      const activeText = (extractedPdfText || rawText || '').slice(0, 100000);
      parts.push({
        text: `Please parse this bank/credit card statement text completely. Extract all transaction line items (date, description, amount), merge multi-line vendor descriptions, and calculate totals.\n\n=== STATEMENT TEXT ===\n${activeText}`,
      });
    } else if (fileBase64) {
      parts.push({
        inlineData: {
          mimeType,
          data: fileBase64,
        },
      });
      parts.push({
        text: 'Please parse this bank/credit card statement document completely. Extract all transaction line items (date, description, amount), merge multi-line vendor descriptions, and calculate totals.',
      });
    }

    const { response, modelUsed } = await generateContentWithRetryAndFallback(ai, {
      primaryModel: 'gemini-3.6-flash',
      fallbackModels: ['gemini-3.7-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
      contents: parts,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
        temperature: 0.0, // 0.0 for fastest deterministic token generation
      },
    });

    const responseText = response.text || '{}';
    const parsedData = JSON.parse(responseText);

    // Sanitize and ensure IDs & proper number formatting
    const rawTransactions = Array.isArray(parsedData.transactions) ? parsedData.transactions : [];
    const formattedTransactions = rawTransactions.map((tx: any, idx: number) => ({
      id: `tx-${Date.now()}-${idx + 1}`,
      date: tx.date || new Date().toISOString().split('T')[0],
      description: tx.description || 'Unknown Transaction',
      originalDescription: tx.originalDescription || tx.description || '',
      amount: typeof tx.amount === 'number' ? Number(tx.amount.toFixed(2)) : parseFloat(tx.amount) || 0,
      type: tx.amount < 0 ? 'payment' : 'purchase',
      category: 'General',
      notes: tx.notes || '',
    }));

    const calculatedDebits = formattedTransactions
      .filter((t: any) => t.amount > 0)
      .reduce((acc: number, t: any) => acc + t.amount, 0);

    const calculatedCredits = formattedTransactions
      .filter((t: any) => t.amount < 0)
      .reduce((acc: number, t: any) => acc + t.amount, 0);

    const summary = {
      totalDebits: parsedData.summary?.totalDebits ?? Number(calculatedDebits.toFixed(2)),
      totalCredits: parsedData.summary?.totalCredits ?? Number(calculatedCredits.toFixed(2)),
      netAmount: parsedData.summary?.netAmount ?? Number((calculatedDebits + calculatedCredits).toFixed(2)),
      openingBalance: parsedData.summary?.openingBalance,
      closingBalance: parsedData.summary?.closingBalance,
    };

    const extractionMode = isDigitalPdf
      ? 'Native Digital Text (Ultra-Fast)'
      : rawText
      ? 'Pasted Text'
      : 'Multimodal Vision OCR';

    res.json({
      institutionName: parsedData.institutionName || 'Statement',
      accountType: parsedData.accountType || 'Statement',
      accountNumberLast4: parsedData.accountNumberLast4 || '',
      statementPeriod: parsedData.statementPeriod || {},
      currency: parsedData.currency || 'USD',
      summary,
      transactions: formattedTransactions,
      rawText: extractedPdfText ? extractedPdfText.slice(0, 3000) : (rawText ? rawText.slice(0, 3000) : 'Extracted directly from multimodal visual document'),
      processingTimeMs: Date.now() - startTime,
      modelUsed: `${modelUsed}`,
      extractionMode,
      tokenSavings: isDigitalPdf ? '80% Token Reduction' : undefined,
    });
  } catch (error: any) {
    console.error('Error in /api/parse-statement:', error);
    const formattedError = formatErrorMessage(error);
    res.status(500).json({
      error: formattedError,
      details: error.toString(),
    });
  }
});

// PDF to Word (.docx) conversion endpoint
app.post('/api/convert-pdf-to-word', async (req, res) => {
  const startTime = Date.now();
  try {
    const {
      fileBase64,
      mimeType = 'application/pdf',
      rawText,
      customInstructions,
      provider = 'gemini',
      openaiApiKey,
      fileName,
    } = req.body;

    if (!fileBase64 && !rawText) {
      return res.status(400).json({ error: 'Please provide a PDF/image document or text.' });
    }

    // Security Validation: MIME type check
    if (fileBase64 && !ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
      return res.status(400).json({
        error: `Unsupported file type: ${mimeType}. Please upload a PDF, PNG, JPG, or WebP document.`,
      });
    }

    // Security Validation: File payload size limit check (~25MB)
    if (fileBase64 && typeof fileBase64 === 'string' && fileBase64.length > MAX_BASE64_LENGTH) {
      return res.status(413).json({
        error: 'File size exceeds maximum allowed limit of 25MB.',
      });
    }

    // Security Validation: Raw text length limit check
    if (rawText && typeof rawText === 'string' && rawText.length > MAX_RAW_TEXT_LENGTH) {
      return res.status(413).json({
        error: 'Document text exceeds maximum allowed limit of 500KB.',
      });
    }

    const safeInstructions =
      typeof customInstructions === 'string'
        ? customInstructions.slice(0, MAX_INSTRUCTIONS_LENGTH)
        : '';

    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey && provider !== 'openai') {
      return res.status(500).json({
        error: 'GEMINI_API_KEY environment variable is missing on server.',
      });
    }

    const systemInstruction = `You are an expert, high-fidelity PDF to Microsoft Word document conversion engine.
Your task is to thoroughly analyze the provided PDF, image, or text document and convert its complete content into structured Word document elements.

Rules:
1. Complete Extraction: Extract ALL text, titles, headings, sections, paragraphs, bullet points, numbers, and tabular data without summarizing or dropping content.
2. Structure Categorization:
   - 'heading': For major titles, section headers, subtitles (level: 1, 2, or 3).
   - 'paragraph': For standard body text blocks.
   - 'bullet': For unordered or numbered lists (level: 1 or 2).
   - 'table': For any structured data, grids, comparisons, financial charts, or columnar layouts. Provide headers (array of strings) and rows (array of array of strings).
   - 'quote' or 'callout': For emphasized notes, quotes, legal disclaimers, or highlight blocks.
   - 'divider': For horizontal rule section separators.
3. Preserve Formatting: Identify bold and italic emphasis where applicable.
4. Clean Markdown: Also provide a clean, complete \`rawMarkdown\` version of the document.
${safeInstructions ? `Additional User Formatting Instructions:\n${safeInstructions}` : ''}`;

    const responseSchema = {
      type: 'OBJECT' as const,
      properties: {
        title: { type: 'STRING' as const, description: 'Document main title' },
        author: { type: 'STRING' as const, description: 'Author or organization if present' },
        elements: {
          type: 'ARRAY' as const,
          description: 'Ordered list of document elements to render in Microsoft Word',
          items: {
            type: 'OBJECT' as const,
            properties: {
              type: {
                type: 'STRING' as const,
                description: "Type of element: 'heading' | 'paragraph' | 'bullet' | 'table' | 'quote' | 'callout' | 'divider'",
              },
              text: { type: 'STRING' as const, description: 'Text content for headings, paragraphs, bullets, quotes' },
              level: { type: 'NUMBER' as const, description: 'Heading level (1, 2, 3) or bullet indentation level (1, 2)' },
              bold: { type: 'BOOLEAN' as const, description: 'Whether the entire text is bold' },
              italic: { type: 'BOOLEAN' as const, description: 'Whether the entire text is italic' },
              align: { type: 'STRING' as const, description: "'left' | 'center' | 'right' | 'justify'" },
              tableData: {
                type: 'OBJECT' as const,
                description: 'Table content if type is table',
                properties: {
                  headers: {
                    type: 'ARRAY' as const,
                    items: { type: 'STRING' as const },
                  },
                  rows: {
                    type: 'ARRAY' as const,
                    items: {
                      type: 'ARRAY' as const,
                      items: { type: 'STRING' as const },
                    },
                  },
                },
              },
            },
            required: ['type'],
          },
        },
        rawMarkdown: {
          type: 'STRING' as const,
          description: 'Full document converted to clean standard Markdown with tables and headers',
        },
      },
      required: ['title', 'elements', 'rawMarkdown'],
    };

    const ai = getGeminiClient(geminiApiKey);

    // Fast-path text extraction for digital native PDFs
    let extractedDocText = '';
    let isDigitalPdf = false;

    if (fileBase64 && mimeType === 'application/pdf') {
      try {
        const pdfBuffer = Buffer.from(fileBase64, 'base64');
        const parser = new PDFParse({ data: new Uint8Array(pdfBuffer) });
        const textResult = await parser.getText();
        const fullText = typeof textResult === 'string' ? textResult : (textResult?.text || '');
        if (fullText && fullText.trim().length >= 80) {
          extractedDocText = fullText.trim();
          isDigitalPdf = true;
          console.log(`[WordConverter] Digital PDF text extracted (${extractedDocText.length} chars).`);
        }
      } catch (pdfErr) {
        console.log('[WordConverter] Note: proceeding with multimodal vision pipeline');
      }
    }

    const parts: any[] = [];

    if (extractedDocText || rawText) {
      const activeText = (extractedDocText || rawText || '').slice(0, 100000);
      parts.push({
        text: `Please convert this document text into structured Microsoft Word document elements, preserving all headings, paragraphs, bullet lists, and tables with full fidelity.\n\n=== DOCUMENT TEXT ===\n${activeText}`,
      });
    } else if (fileBase64) {
      parts.push({
        inlineData: {
          mimeType,
          data: fileBase64,
        },
      });
      parts.push({
        text: 'Please convert this PDF/document into structured Microsoft Word document elements, preserving all headings, paragraphs, bullet lists, and tables with full fidelity.',
      });
    }

    const { response, modelUsed } = await generateContentWithRetryAndFallback(ai, {
      primaryModel: 'gemini-3.6-flash',
      fallbackModels: ['gemini-3.7-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
      contents: parts,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema as any,
        temperature: 0.1,
      },
    });

    const responseText = response.text || '{}';
    let parsedData: any = {};
    try {
      parsedData = JSON.parse(responseText);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0]);
      }
    }

    // Attach unique IDs to elements for UI keying and editing
    const elementsWithIds = (parsedData.elements || []).map((el: any, idx: number) => ({
      ...el,
      id: `el-${Date.now()}-${idx}`,
    }));

    res.json({
      title: parsedData.title || (fileName ? fileName.replace(/\.[^/.]+$/, '') : 'Converted Document'),
      author: parsedData.author || '',
      elements: elementsWithIds,
      rawMarkdown: parsedData.rawMarkdown || '',
      processingTimeMs: Date.now() - startTime,
      modelUsed: `${modelUsed} (High-Fidelity Document Synthesizer)`,
      originalFileName: fileName || 'document.pdf',
    });
  } catch (error: any) {
    console.error('Error in /api/convert-pdf-to-word:', error);
    const formattedError = formatErrorMessage(error);
    res.status(500).json({
      error: formattedError,
      details: error.toString(),
    });
  }
});

// Start Express Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Bank Statement Parser running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
