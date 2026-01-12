import type Database from 'better-sqlite3';
import type { SearchParams, SearchResult } from '@shared/types/book.types';
import { SEARCH_CONFIG } from '@shared/constants/database.constants';
import { DatabaseManager } from './DatabaseManager';
import { BookRepository } from './BookRepository';

/**
 * Repository לחיפוש מלא בתוכן הספרים
 * משתמש ב-FTS5 לחיפוש מהיר ויעיל
 */
export class SearchRepository {
  private db: Database.Database;

  constructor(
    private dbManager: DatabaseManager,
    private bookRepository: BookRepository
  ) {
    this.db = dbManager.getDatabase();
  }

  /**
   * חיפוש מלא בתוכן הספרים
   */
  public search(params: SearchParams): SearchResult[] {
    const {
      query,
      categories,
      authors,
      yearFrom,
      yearTo,
      language,
      limit = SEARCH_CONFIG.DEFAULT_LIMIT,
      offset = 0,
    } = params;

    // בניית שאילתת FTS5
    const ftsQuery = this.buildFTSQuery(query);

    // בניית WHERE clause לפילטרים
    const filters: string[] = [];
    const filterParams: any[] = [];

    if (categories && categories.length > 0) {
      filters.push(`b.category IN (${categories.map(() => '?').join(',')})`);
      filterParams.push(...categories);
    }

    if (authors && authors.length > 0) {
      filters.push(`b.author IN (${authors.map(() => '?').join(',')})`);
      filterParams.push(...authors);
    }

    if (yearFrom) {
      filters.push('b.year >= ?');
      filterParams.push(yearFrom);
    }

    if (yearTo) {
      filters.push('b.year <= ?');
      filterParams.push(yearTo);
    }

    if (language) {
      filters.push('b.language = ?');
      filterParams.push(language);
    }

    const whereClause = filters.length > 0 ? `AND ${filters.join(' AND ')}` : '';

    // שאילתה מלאה
    const sql = `
      SELECT
        fts.book_id,
        fts.page_number,
        b.*,
        snippet(pages_fts, 2, '<mark>', '</mark>', '...', ${SEARCH_CONFIG.SNIPPET_TOKENS}) as snippet,
        rank as relevance_score
      FROM pages_fts fts
      INNER JOIN books b ON fts.book_id = b.id
      WHERE pages_fts MATCH ?
      ${whereClause}
      ORDER BY rank
      LIMIT ? OFFSET ?
    `;

    const stmt = this.db.prepare(sql);
    const rows = stmt.all(ftsQuery, ...filterParams, limit, offset);

    return rows.map(row => this.mapRowToSearchResult(row));
  }

  /**
   * חיפוש ספרים לפי כותרת
   */
  public searchByTitle(title: string, limit = 20): SearchResult[] {
    const stmt = this.db.prepare(`
      SELECT * FROM books
      WHERE title LIKE ?
      ORDER BY title
      LIMIT ?
    `);

    const rows = stmt.all(`%${title}%`, limit);
    return rows.map(row => ({
      book: this.bookRepository['mapRowToBook'](row),
      pageNumber: 0,
      snippet: '',
      relevanceScore: 1.0,
      highlights: [],
    }));
  }

  /**
   * בניית שאילתת FTS5 מחיפוש משתמש
   */
  private buildFTSQuery(query: string): string {
    // ניקוי ותקינות השאילתה
    const cleaned = query.trim().replace(/[^\u0590-\u05FF\w\s]/g, ' ');
    
    // פיצול למילים
    const words = cleaned.split(/\s+/).filter(w => w.length >= 2);
    
    if (words.length === 0) {
      return '*';
    }

    // בניית שאילתה עם OR בין המילים
    return words.map(word => `"${word}"`).join(' OR ');
  }

  /**
   * המרת שורה לתוצאת חיפוש
   */
  private mapRowToSearchResult(row: any): SearchResult {
    const book = this.bookRepository.findById(row.book_id);
    
    if (!book) {
      throw new Error(`Book not found: ${row.book_id}`);
    }

    return {
      book,
      pageNumber: row.page_number,
      snippet: row.snippet || '',
      relevanceScore: Math.abs(row.relevance_score || 0),
      highlights: this.extractHighlights(row.snippet || ''),
    };
  }

  /**
   * חילוץ הדגשות מה-snippet
   */
  private extractHighlights(snippet: string): Array<{ start: number; end: number; text: string }> {
    const highlights: Array<{ start: number; end: number; text: string }> = [];
    const regex = /<mark>(.*?)<\/mark>/g;
    let match;

    while ((match = regex.exec(snippet)) !== null) {
      highlights.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1],
      });
    }

    return highlights;
  }

  /**
   * ספירת תוצאות חיפוש
   */
  public countResults(params: SearchParams): number {
    const ftsQuery = this.buildFTSQuery(params.query);
    
    const stmt = this.db.prepare(`
      SELECT COUNT(*) as count
      FROM pages_fts
      WHERE pages_fts MATCH ?
    `);

    const result = stmt.get(ftsQuery) as { count: number };
    return result.count;
  }
}
