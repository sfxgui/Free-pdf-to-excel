import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} from 'docx';
import type { DocxElement } from '../types';

export async function generateDocxBlob(
  title: string,
  elements: DocxElement[],
  options?: {
    author?: string;
    description?: string;
    style?: 'modern' | 'classic' | 'compact';
  }
): Promise<Blob> {
  const children: (Paragraph | Table)[] = [];

  // Title block
  if (title) {
    children.push(
      new Paragraph({
        text: title,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 300, before: 100 },
      })
    );
  }

  for (const el of elements) {
    if (el.type === 'heading') {
      let headingLevel: typeof HeadingLevel.HEADING_1 | typeof HeadingLevel.HEADING_2 | typeof HeadingLevel.HEADING_3 = HeadingLevel.HEADING_1;
      if (el.level === 2) headingLevel = HeadingLevel.HEADING_2;
      if (el.level === 3) headingLevel = HeadingLevel.HEADING_3;

      children.push(
        new Paragraph({
          text: el.text || '',
          heading: headingLevel,
          spacing: {
            before: el.level === 1 ? 280 : 200,
            after: 120,
          },
        })
      );
    } else if (el.type === 'paragraph') {
      const runs: TextRun[] = [];
      if (el.runs && el.runs.length > 0) {
        el.runs.forEach((r) => {
          runs.push(
            new TextRun({
              text: r.text,
              bold: r.bold,
              italics: r.italic,
              underline: r.underline ? {} : undefined,
              font: 'Calibri',
              size: 22, // 11pt
            })
          );
        });
      } else {
        runs.push(
          new TextRun({
            text: el.text || '',
            bold: el.bold,
            italics: el.italic,
            font: 'Calibri',
            size: 22,
          })
        );
      }

      children.push(
        new Paragraph({
          children: runs,
          alignment:
            el.align === 'center'
              ? AlignmentType.CENTER
              : el.align === 'right'
              ? AlignmentType.RIGHT
              : el.align === 'justify'
              ? AlignmentType.JUSTIFIED
              : AlignmentType.LEFT,
          spacing: { after: 140, line: 276 }, // 1.15 line spacing
        })
      );
    } else if (el.type === 'bullet') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: el.text || '',
              bold: el.bold,
              italics: el.italic,
              font: 'Calibri',
              size: 22,
            }),
          ],
          bullet: {
            level: (el.level || 1) - 1,
          },
          spacing: { after: 80, line: 260 },
        })
      );
    } else if (el.type === 'quote' || el.type === 'callout') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: el.text || '',
              italics: true,
              color: '475569',
              font: 'Calibri',
              size: 21,
            }),
          ],
          indent: { left: 720, right: 720 }, // 0.5 inch indent
          spacing: { before: 140, after: 140, line: 260 },
        })
      );
    } else if (el.type === 'divider') {
      children.push(
        new Paragraph({
          text: '',
          border: {
            bottom: {
              color: 'CBD5E1',
              size: 6,
              style: BorderStyle.SINGLE,
            },
          },
          spacing: { before: 140, after: 140 },
        })
      );
    } else if (el.type === 'table' && el.tableData) {
      const { headers, rows } = el.tableData;
      const tableRows: TableRow[] = [];

      // Header Row
      if (headers && headers.length > 0) {
        tableRows.push(
          new TableRow({
            tableHeader: true,
            children: headers.map(
              (h) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: h,
                          bold: true,
                          color: 'FFFFFF',
                          font: 'Calibri',
                          size: 20, // 10pt
                        }),
                      ],
                      alignment: AlignmentType.LEFT,
                    }),
                  ],
                  shading: {
                    type: ShadingType.CLEAR,
                    fill: '334155', // Slate-700
                  },
                  margins: {
                    top: 120,
                    bottom: 120,
                    left: 140,
                    right: 140,
                  },
                })
            ),
          })
        );
      }

      // Data Rows
      if (rows && rows.length > 0) {
        rows.forEach((row, rowIdx) => {
          tableRows.push(
            new TableRow({
              children: row.map(
                (cell) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: cell,
                            font: 'Calibri',
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                    shading: {
                      type: ShadingType.CLEAR,
                      fill: rowIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF',
                    },
                    margins: {
                      top: 100,
                      bottom: 100,
                      left: 140,
                      right: 140,
                    },
                  })
              ),
            })
          );
        });
      }

      if (tableRows.length > 0) {
        children.push(
          new Table({
            rows: tableRows,
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
          })
        );

        // Small spacing after table
        children.push(
          new Paragraph({
            text: '',
            spacing: { after: 160 },
          })
        );
      }
    }
  }

  const doc = new Document({
    creator: options?.author || 'Free PDF to Word Converter',
    description: options?.description || 'Converted from PDF document',
    title: title || 'Converted Document',
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
