/**
 * טייפים לעבודה עם מסד הנתונים
 */

export interface DatabaseConfig {
  path: string;
  readonly: boolean;
  verbose?: boolean;
}

export interface DatabaseMigration {
  version: number;
  name: string;
  up: string;
  down: string;
}

export interface IndexingProgress {
  bookId: string;
  bookTitle: string;
  currentPage: number;
  totalPages: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  error?: string;
}

export interface IndexingStats {
  totalBooks: number;
  processedBooks: number;
  failedBooks: number;
  totalPages: number;
  processedPages: number;
  startTime: Date;
  estimatedTimeRemaining?: number;
}
