/**
 * קבועים למסד הנתונים
 */

export const DATABASE_CONFIG = {
  NAME: 'library.db',
  VERSION: 1,
  PAGE_SIZE: 4096,
  CACHE_SIZE: -64000, // 64MB
  JOURNAL_MODE: 'WAL',
  SYNCHRONOUS: 'NORMAL',
} as const;

export const FTS_CONFIG = {
  TOKENIZER: 'unicode61',
  REMOVE_DIACRITICS: 1,
  CATEGORIES: 'co L* N* Z*',
  MIN_TOKEN_LENGTH: 2,
  MAX_TOKEN_LENGTH: 50,
} as const;

export const SEARCH_CONFIG = {
  DEFAULT_LIMIT: 50,
  MAX_LIMIT: 500,
  SNIPPET_LENGTH: 150,
  SNIPPET_TOKENS: 10,
  MIN_RELEVANCE_SCORE: 0.1,
} as const;

export const INDEXING_CONFIG = {
  BATCH_SIZE: 100,
  MAX_CONCURRENT_BOOKS: 3,
  PAGE_EXTRACTION_TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
} as const;
