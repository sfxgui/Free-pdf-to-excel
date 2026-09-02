import * as pdfjsLib from 'pdfjs-dist';

// Set up worker source
if (typeof window !== 'undefined') {
  try {
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
    }
  } catch (err) {
    console.warn('PDF.js worker setup warning:', err);
  }
}

interface TextItemWithPos {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasEOL?: boolean;
  fontName?: string;
}

/**
 * Extract selectable text from a PDF with spatial line-break and paragraph reconstruction.
 */
export async function extractTextFromPdfFile(fileOrBuffer: File | ArrayBuffer | Uint8Array): Promise<string> {
  try {
    let data: Uint8Array;
    if (fileOrBuffer instanceof File) {
      const buffer = await fileOrBuffer.arrayBuffer();
      data = new Uint8Array(buffer);
    } else if (fileOrBuffer instanceof ArrayBuffer) {
      data = new Uint8Array(fileOrBuffer);
    } else {
      data = fileOrBuffer;
    }

    const loadingTask = pdfjsLib.getDocument({
      data,
      useSystemFonts: true,
      disableFontFace: true,
    });

    const pdfDoc = await loadingTask.promise;
    let fullDocumentText = '';

    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      const items: TextItemWithPos[] = [];
      for (const rawItem of textContent.items as any[]) {
        const str = rawItem.str;
        if (!str || str.trim().length === 0) continue;

        const transform = rawItem.transform || [1, 0, 0, 1, 0, 0];
        const x = transform[4] || 0;
        const y = transform[5] || 0;
        const height = rawItem.height || Math.abs(transform[3]) || 10;
        const width = rawItem.width || str.length * (height * 0.5);

        items.push({
          str,
          x,
          y,
          width,
          height,
          hasEOL: rawItem.hasEOL,
          fontName: rawItem.fontName,
        });
      }

      if (items.length === 0) continue;

      // Sort items by Y (top-to-bottom: higher Y in PDF is higher on page), then by X (left-to-right)
      items.sort((a, b) => {
        const yDiff = b.y - a.y;
        if (Math.abs(yDiff) > 3.0) {
          return yDiff; // Different line: higher Y first
        }
        return a.x - b.x; // Same line: left to right
      });

      // Group items into lines
      const lines: { text: string; y: number; height: number }[] = [];
      let currentLineItems: TextItemWithPos[] = [];
      let currentLineY = items[0].y;
      let maxLineHeight = items[0].height;

      for (const item of items) {
        if (Math.abs(item.y - currentLineY) <= 3.5) {
          currentLineItems.push(item);
          maxLineHeight = Math.max(maxLineHeight, item.height);
        } else {
          // Flush previous line
          if (currentLineItems.length > 0) {
            currentLineItems.sort((a, b) => a.x - b.x);
            let lineStr = '';
            for (let i = 0; i < currentLineItems.length; i++) {
              const cur = currentLineItems[i];
              if (i > 0) {
                const prev = currentLineItems[i - 1];
                const gap = cur.x - (prev.x + prev.width);
                if (gap > 1.8 && !lineStr.endsWith(' ') && !cur.str.startsWith(' ')) {
                  lineStr += ' ';
                }
              }
              lineStr += cur.str;
            }
            lines.push({ text: lineStr.trim(), y: currentLineY, height: maxLineHeight });
          }

          currentLineItems = [item];
          currentLineY = item.y;
          maxLineHeight = item.height;
        }
      }

      // Flush last line
      if (currentLineItems.length > 0) {
        currentLineItems.sort((a, b) => a.x - b.x);
        let lineStr = '';
        for (let i = 0; i < currentLineItems.length; i++) {
          const cur = currentLineItems[i];
          if (i > 0) {
            const prev = currentLineItems[i - 1];
            const gap = cur.x - (prev.x + prev.width);
            if (gap > 1.8 && !lineStr.endsWith(' ') && !cur.str.startsWith(' ')) {
              lineStr += ' ';
            }
          }
          lineStr += cur.str;
        }
        lines.push({ text: lineStr.trim(), y: currentLineY, height: maxLineHeight });
      }

      // Build page text with proper line breaks & paragraph gaps
      let pageText = '';
      for (let i = 0; i < lines.length; i++) {
        const curLine = lines[i];
        if (!curLine.text) continue;

        if (i > 0) {
          const prevLine = lines[i - 1];
          const verticalGap = Math.abs(prevLine.y - curLine.y);
          const avgLineHeight = (prevLine.height + curLine.height) / 2 || 12;

          // If gap is more than 1.4x line height, add extra newline for paragraph separation
          if (verticalGap > avgLineHeight * 1.35) {
            pageText += '\n\n';
          } else {
            pageText += '\n';
          }
        }

        pageText += curLine.text;
      }

      if (pageText.trim().length > 0) {
        fullDocumentText += (fullDocumentText ? '\n\n' : '') + pageText.trim();
      }
    }

    return cleanAndFormatExtractedText(fullDocumentText);
  } catch (err) {
    console.warn('Client-side PDF text extraction failed:', err);
    return '';
  }
}

/**
 * Intelligent post-processor to split concatenated headings, bullets, and section breaks.
 */
export function cleanAndFormatExtractedText(text: string): string {
  if (!text) return '';

  let cleaned = text;

  // Major section headers in resumes and documents that might be stuck to adjacent text
  const sectionKeywords = [
    'PROFESSIONAL SUMMARY',
    'EXECUTIVE SUMMARY',
    'CAREER OBJECTIVE',
    'CORE COMPETENCIES',
    'KEY SKILLS',
    'TECHNICAL SKILLS',
    'AREAS OF EXPERTISE',
    'SKILLS & COMPETENCIES',
    'WORK EXPERIENCE',
    'PROFESSIONAL EXPERIENCE',
    'EMPLOYMENT HISTORY',
    'CAREER HIGHLIGHTS',
    'EDUCATION',
    'ACADEMIC BACKGROUND',
    'CERTIFICATIONS',
    'LICENSES & CERTIFICATIONS',
    'PROJECTS',
    'KEY ACHIEVEMENTS',
    'AWARDS & HONORS',
    'PUBLICATIONS',
    'VOLUNTEER EXPERIENCE',
    'LANGUAGES',
    'REFERENCES',
    'TERMS AND CONDITIONS',
    'SCOPE OF WORK',
    'PAYMENT TERMS',
  ];

  for (const keyword of sectionKeywords) {
    // Regex matches keyword if it has text preceding it on the same line
    const regex = new RegExp(`(?<=[^\\n])\\s+(${keyword}\\b)`, 'g');
    cleaned = cleaned.replace(regex, '\n\n## $1\n');

    // Also match if it starts a line without markdown
    const startLineRegex = new RegExp(`(^|\\n)(${keyword})(:?)(\\n|$)`, 'g');
    cleaned = cleaned.replace(startLineRegex, '$1## $2$3$4');
  }

  // Handle contact info separator lines (e.g., email | phone | city)
  cleaned = cleaned.replace(/\s+([|•·])\s+/g, ' $1 ');

  return cleaned.trim();
}
