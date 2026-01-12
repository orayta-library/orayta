import Database from 'better-sqlite3';
import path from 'path';
import { DATABASE_CONFIG, FTS_CONFIG } from '@shared/constants/database.constants';
import type { DatabaseConfig } from '@shared/types/database.types';

/**
 * מנהל מסד הנתונים המרכזי
 * אחראי על יצירה, חיבור ותחזוקה של מסד הנתונים
 */
export class DatabaseManager {
  private db: Database.Database | null = null;
  private config: DatabaseConfig;

  constructor(config: Partial<DatabaseConfig> = {}) {
    this.config = {
      path: config.path || path.join(process.cwd(), 'data', DATABASE_CONFIG.NAME),
      readonly: config.readonly || false,
      verbose: config.verbose || false,
    };
  }

  /**
   * פתיחת חיבור למסד הנתונים
   */
  public connect(): void {
    if (this.db) {
      return;
    }

    this.db = new Database(this.config.path, {
      readonly: this.config.readonly,
      verbose: this.config.verbose ? console.log : undefined,
    });

    this.optimizeDatabase();
    this.initializeSchema();
  }

  /**
   * אופטימיזציה של הגדרות מסד הנתונים
   */
  private optimizeDatabase(): void {
    if (!this.db) return;

    this.db.pragma(`page_size = ${DATABASE_CONFIG.PAGE_SIZE}`);
    this.db.pragma(`cache_size = ${DATABASE_CONFIG.CACHE_SIZE}`);
    this.db.pragma(`journal_mode = ${DATABASE_CONFIG.JOURNAL_MODE}`);
    this.db.pragma(`synchronous = ${DATABASE_CONFIG.SYNCHRONOUS}`);
    this.db.pragma('foreign_keys = ON');
    this.db.pragma('temp_store = MEMORY');
  }

  /**
   * יצירת סכמת מסד הנתונים
   */
  private initializeSchema(): void {
    if (!this.db) return;

    // טבלת ספרים
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS books (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        category TEXT NOT NULL,
        subcategory TEXT,
        year INTEGER,
        publisher TEXT,
        language TEXT NOT NULL CHECK(language IN ('hebrew', 'aramaic', 'mixed')),
        page_count INTEGER NOT NULL,
        file_size INTEGER NOT NULL,
        file_path TEXT NOT NULL UNIQUE,
        thumbnail_path TEXT,
        added_date INTEGER NOT NULL,
        last_modified INTEGER NOT NULL,
        tags TEXT,
        description TEXT
      );
    `);

    // טבלת עמודים
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS pages (
        book_id TEXT NOT NULL,
        page_number INTEGER NOT NULL,
        content TEXT NOT NULL,
        has_images INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (book_id, page_number),
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      );
    `);

    // טבלת קטגוריות
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        parent_id TEXT,
        book_count INTEGER NOT NULL DEFAULT 0,
        icon TEXT,
        FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
      );
    `);

    // אינדקסים לביצועים
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
      CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
      CREATE INDEX IF NOT EXISTS idx_books_year ON books(year);
      CREATE INDEX IF NOT EXISTS idx_books_language ON books(language);
      CREATE INDEX IF NOT EXISTS idx_pages_book_id ON pages(book_id);
    `);

    // טבלת FTS5 לחיפוש מלא
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS pages_fts USING fts5(
        book_id UNINDEXED,
        page_number UNINDEXED,
        content,
        tokenize='${FTS_CONFIG.TOKENIZER} remove_diacritics ${FTS_CONFIG.REMOVE_DIACRITICS} categories "${FTS_CONFIG.CATEGORIES}"'
      );
    `);

    // טריגרים לסנכרון FTS
    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS pages_ai AFTER INSERT ON pages BEGIN
        INSERT INTO pages_fts(book_id, page_number, content)
        VALUES (new.book_id, new.page_number, new.content);
      END;

      CREATE TRIGGER IF NOT EXISTS pages_ad AFTER DELETE ON pages BEGIN
        DELETE FROM pages_fts WHERE book_id = old.book_id AND page_number = old.page_number;
      END;

      CREATE TRIGGER IF NOT EXISTS pages_au AFTER UPDATE ON pages BEGIN
        UPDATE pages_fts SET content = new.content
        WHERE book_id = new.book_id AND page_number = new.page_number;
      END;
    `);

    // טבלת מטא-דאטה
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS metadata (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);

    this.setMetadata('schema_version', DATABASE_CONFIG.VERSION.toString());
  }

  /**
   * קבלת אובייקט Database לשימוש ישיר
   */
  public getDatabase(): Database.Database {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  /**
   * שמירת מטא-דאטה
   */
  public setMetadata(key: string, value: string): void {
    if (!this.db) return;

    const stmt = this.db.prepare(`
      INSERT INTO metadata (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = ?
    `);

    const now = Date.now();
    stmt.run(key, value, now, value, now);
  }

  /**
   * קריאת מטא-דאטה
   */
  public getMetadata(key: string): string | null {
    if (!this.db) return null;

    const stmt = this.db.prepare('SELECT value FROM metadata WHERE key = ?');
    const row = stmt.get(key) as { value: string } | undefined;
    return row?.value || null;
  }

  /**
   * סגירת החיבור למסד הנתונים
   */
  public close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  /**
   * ביצוע אופטימיזציה של מסד הנתונים
   */
  public optimize(): void {
    if (!this.db) return;

    this.db.exec('VACUUM;');
    this.db.exec('ANALYZE;');
    this.db.exec('PRAGMA optimize;');
  }
}
