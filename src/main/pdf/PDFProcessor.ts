import * as pdfjsLib from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { INDEXING_CONFIG } from '@shared/constants/database.constants';

/**
 * מעבד PDF - חילוץ טקסט מקבצי PDF
 */
export class PDFProcessor {
  constructor() {
    // הגדרת worker path ל-PDF.js
    pdfjsLib.GlobalWorkerOptions.workerSrc = 
      `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  }

  /**
   * חילוץ טקסט מכל העמודים בקובץ PDF
   */
  public async extractAllPages(filePath: string): Promise<Map<number, string>> {
    const loadingTask = pdfjsLib.getDocument(filePath);
    const pdf = await loadingTask.promise;
    
    const pages = new Map<number, string>();
    const numPages = pdf.numPages;

    // עיבוד עמודים במקביל (בקבוצות)
    for (let i = 1; i <= numPages; i += INDEXING_CONFIG.BATCH_SIZE) {
      const batch = [];
      const end = Math.min(i + INDEXING_CONFIG.BATCH_SIZE, numPages + 1);

      for (let pageNum = i; pageNum < end; pageNum++) {
        batch.push(this.extractPageText(pdf, pageNum));
      }

      const results = await Promise.all(batch);
      results.forEach((text, index) => {
        pages.set(i + index, text);
      });
    }

    return pages;
  }

  /**
   * חילוץ טקסט מעמוד בודד
   */
  private async extractPageText(
    pdf: pdfjsLib.PDFDocumentProxy,
    pageNumber: number
  ): Promise<string> {
    try {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      
      // חיבור כל פריטי הטקסט
      const text = textContent.items
        .map(item => {
          if ('str' in item) {
            return (item as TextItem).str;
          }
          return '';
        })
        .join(' ');

      return this.cleanText(text);
    } catch (error) {
      console.error(`Error extracting page ${pageNumber}:`, error);
      return '';
    }
  }

  /**
   * ניקוי וסידור טקסט
   */
  private cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ')
      .replace(/[\x00-\x1F\x7F]/g, '')
      .trim();
  }
}
