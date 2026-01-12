/**
 * ספר בודד במאגר
 */
export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  subcategory?: string;
  year?: number;
  publisher?: string;
  language: 'hebrew' | 'aramaic' | 'mixed';
  pageCount: number;
  fileSize: number;
  filePath: string;
  thumbnailPath?: string;
  addedDate: Date;
  lastModified: Date;
  tags: string[];
  description?: string;
}

/**
 * מטא-דאטה של עמוד בספר
 */
export interface BookPage {
  bookId: string;
  pageNumber: number;
  content: string;
  hasImages: boolean;
}

/**
 * קטגוריה של ספרים
 */
export interface Category {
  id: string;
  name: string;
  parentId?: string;
  bookCount: number;
  icon?: string;
}

/**
 * תוצאת חיפוש
 */
export interface SearchResult {
  book: Book;
  pageNumber: number;
  snippet: string;
  relevanceScore: number;
  highlights: SearchHighlight[];
}

/**
 * הדגשה בתוצאת חיפוש
 */
export interface SearchHighlight {
  start: number;
  end: number;
  text: string;
}

/**
 * פרמטרים לחיפוש
 */
export interface SearchParams {
  query: string;
  categories?: string[];
  authors?: string[];
  yearFrom?: number;
  yearTo?: number;
  language?: Book['language'];
  limit?: number;
  offset?: number;
}

/**
 * סטטיסטיקות של המאגר
 */
export interface LibraryStats {
  totalBooks: number;
  totalPages: number;
  totalSize: number;
  categoriesCount: number;
  authorsCount: number;
  lastIndexed: Date;
}
