import type Database from 'better-sqlite3';
import type { Book } from '@shared/types/book.types';
import { DatabaseManager } from './DatabaseManager';

/**
 * Repository לניהול ספרים במסד הנתונים
 * מממש את שכבת הגישה לנתונים (Data Access Layer)
 */
export class BookRepository {
  private db: Database.Database;

  constructor(private dbManager: DatabaseManager) {
    this.db = dbManager.getDatabase();
  }

  /**
   * הוספת ספר חדש
   */
  public insert(book: Book): void {
    const stmt = this.db.prepare(`
      INSERT INTO books (
        id, title, author, category, subcategory, year, publisher,
        language, page_count, file_size, file_path, thumbnail_path,
        added_date, last_modified, tags, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      book.id,
      book.title,
      book.author,
      book.category,
      book.subcategory || null,
      book.year || null,
      book.publisher || null,
      book.language,
      book.pageCount,
      book.fileSize,
      book.filePath,
      book.thumbnailPath || null,
      book.addedDate.getTime(),
      book.lastModified.getTime(),
      JSON.stringify(book.tags),
      book.description || null
    );
  }

  /**
   * עדכון ספר קיים
   */
  public update(book: Book): void {
    const stmt = this.db.prepare(`
      UPDATE books SET
        title = ?, author = ?, category = ?, subcategory = ?,
        year = ?, publisher = ?, language = ?, page_count = ?,
        file_size = ?, thumbnail_path = ?, last_modified = ?,
        tags = ?, description = ?
      WHERE id = ?
    `);

    stmt.run(
      book.title,
      book.author,
      book.category,
      book.subcategory || null,
      book.year || null,
      book.publisher || null,
      book.language,
      book.pageCount,
      book.fileSize,
      book.thumbnailPath || null,
      book.lastModified.getTime(),
      JSON.stringify(book.tags),
      book.description || null,
      book.id
    );
  }

  /**
   * מחיקת ספר
   */
  public delete(bookId: string): void {
    const stmt = this.db.prepare('DELETE FROM books WHERE id = ?');
    stmt.run(bookId);
  }

  /**
   * קבלת ספר לפי ID
   */
  public findById(bookId: string): Book | null {
    const stmt = this.db.prepare('SELECT * FROM books WHERE id = ?');
    const row = stmt.get(bookId);
    return row ? this.mapRowToBook(row) : null;
  }

  /**
   * קבלת כל הספרים
   */
  public findAll(limit = 100, offset = 0): Book[] {
    const stmt = this.db.prepare(`
      SELECT * FROM books
      ORDER BY title
      LIMIT ? OFFSET ?
    `);
    const rows = stmt.all(limit, offset);
    return rows.map(row => this.mapRowToBook(row));
  }

  /**
   * חיפוש ספרים לפי קטגוריה
   */
  public findByCategory(category: string): Book[] {
    const stmt = this.db.prepare(`
      SELECT * FROM books
      WHERE category = ?
      ORDER BY title
    `);
    const rows = stmt.all(category);
    return rows.map(row => this.mapRowToBook(row));
  }

  /**
   * חיפוש ספרים לפי מחבר
   */
  public findByAuthor(author: string): Book[] {
    const stmt = this.db.prepare(`
      SELECT * FROM books
      WHERE author LIKE ?
      ORDER BY title
    `);
    const rows = stmt.all(`%${author}%`);
    return rows.map(row => this.mapRowToBook(row));
  }

  /**
   * ספירת כל הספרים
   */
  public count(): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM books');
    const result = stmt.get() as { count: number };
    return result.count;
  }

  /**
   * קבלת רשימת מחברים ייחודיים
   */
  public getUniqueAuthors(): string[] {
    const stmt = this.db.prepare(`
      SELECT DISTINCT author FROM books
      ORDER BY author
    `);
    const rows = stmt.all() as Array<{ author: string }>;
    return rows.map(row => row.author);
  }

  /**
   * המרת שורה מהדאטאבייס לאובייקט Book
   */
  private mapRowToBook(row: any): Book {
    return {
      id: row.id,
      title: row.title,
      author: row.author,
      category: row.category,
      subcategory: row.subcategory,
      year: row.year,
      publisher: row.publisher,
      language: row.language,
      pageCount: row.page_count,
      fileSize: row.file_size,
      filePath: row.file_path,
      thumbnailPath: row.thumbnail_path,
      addedDate: new Date(row.added_date),
      lastModified: new Date(row.last_modified),
      tags: JSON.parse(row.tags || '[]'),
      description: row.description,
    };
  }
}
