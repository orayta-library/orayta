import path from 'path';
import { promises as fs } from 'fs';
import { DatabaseManager } from '../database/DatabaseManager';
import { BookRepository } from '../database/BookRepository';
import { PDFProcessor } from '../pdf/PDFProcessor';
import type { Book, BookPage } from '@shared/types/book.types';
import type { IndexingProgress, IndexingStats } from '@shared/types/database.types';
import { INDEXING_CONFIG } from '@shared/constants/database.constants';

/**
 * שירות אינדוקס - אחראי על סריקה והוספת ספרים למאגר
 */
export class IndexingService {
  private pdfProcessor: PDFProcessor;
  private bookRepository: BookRepository;
  private db: DatabaseManager;
  private isIndexing = false;
  private currentProgress: IndexingProgress | null = null;

  constructor(dbManager: DatabaseManager) {
    this.db = dbManager;
    this.bookRepository = new BookRepository(dbManager);
    this.pdfProcessor = new PDFProcessor();
  }

  /**
   * אינדוקס תיקייה מלאה של ספרים
   */
  public async indexDirectory(
    directoryPath: string,
    onProgress?: (progress: IndexingProgress) => void
  ): Promise<IndexingStats> {
    if (this.isIndexing) {
      throw new Error('Indexing already in progress');
    }

    this.isIndexing = true;
    const stats: IndexingStats = {
      totalBooks: 0,
      processedBooks: 0,
      failedBooks: 0,
      totalPages: 0,
      processedPages: 0,
      startTime: new Date(),
    };

    try {
      const files = await this.findPDFFiles(directoryPath);
      stats.totalBooks = files.length;

      for (const filePath of files) {
        try {
          await this.indexBook(filePath, onProgress);
          stats.processedBooks++;
        } catch (error) {
          console.error(`Failed to index ${filePath}:`, error);
          stats.failedBooks++;
        }
      }

      return stats;
    } finally {
      this.isIndexing = false;
      this.currentProgress = null;
    }
  }

  /**
   * אינדוקס ספר בודד
   */
  private async indexBook(
    filePath: string,
    onProgress?: (progress: IndexingProgress) => void
  ): Promise<void> {
    const fileName = path.basename(filePath);
    const fileStats = await fs.stat(filePath);

    // חילוץ מטא-דאטה מהקובץ
    const metadata = await this.extractMetadata(filePath);
    const pages = await this.pdfProcessor.extractAllPages(filePath);

    // יצירת אובייקט Book
    const book: Book = {
      id: this.generateBookId(filePath),
      title: metadata.title || fileName.replace('.pdf', ''),
      author: metadata.author || 'לא ידוע',
      category: metadata.category || 'כללי',
      language: 'hebrew',
      pageCount: pages.size,
      fileSize: fileStats.size,
      filePath,
      addedDate: new Date(),
      lastModified: new Date(fileStats.mtime),
      tags: [],
    };

    // שמירה בדאטאבייס
    this.bookRepository.insert(book);

    // שמירת עמודים
    const db = this.db.getDatabase();
    const insertPageStmt = db.prepare(`
      INSERT INTO pages (book_id, page_number, content, has_images)
      VALUES (?, ?, ?, ?)
    `);

    const transaction = db.transaction((pages: Map<number, string>) => {
      for (const [pageNum, content] of pages) {
        insertPageStmt.run(book.id, pageNum, content, 0);
        
        if (onProgress) {
          this.currentProgress = {
            bookId: book.id,
            bookTitle: book.title,
            currentPage: pageNum,
            totalPages: book.pageCount,
            status: 'processing',
          };
          onProgress(this.currentProgress);
        }
      }
    });

    transaction(pages);
  }

  /**
   * חיפוש קבצי PDF בתיקייה
   */
  private async findPDFFiles(directoryPath: string): Promise<string[]> {
    const files: string[] = [];
    const entries = await fs.readdir(directoryPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(directoryPath, entry.name);

      if (entry.isDirectory()) {
        const subFiles = await this.findPDFFiles(fullPath);
        files.push(...subFiles);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
        files.push(fullPath);
      }
    }

    return files;
  }

  /**
   * חילוץ מטא-דאטה מקובץ PDF
   */
  private async extractMetadata(filePath: string): Promise<Partial<Book>> {
    // כאן ניתן להוסיף לוגיקה מתקדמת יותר
    // לחילוץ מטא-דאטה מה-PDF או משם הקובץ
    return {};
  }

  /**
   * יצירת ID ייחודי לספר
   */
  private generateBookId(filePath: string): string {
    const hash = require('crypto')
      .createHash('sha256')
      .update(filePath)
      .digest('hex');
    return hash.substring(0, 16);
  }

  /**
   * בדיקה האם אינדוקס פועל כרגע
   */
  public isCurrentlyIndexing(): boolean {
    return this.isIndexing;
  }

  /**
   * קבלת התקדמות נוכחית
   */
  public getCurrentProgress(): IndexingProgress | null {
    return this.currentProgress;
  }
}
