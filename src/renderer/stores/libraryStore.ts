import { create } from 'zustand';
import type { Book, Category, SearchResult } from '@shared/types/book.types';

/**
 * State management למאגר הספרים
 */
interface LibraryState {
  // Books
  books: Book[];
  selectedBook: Book | null;
  setBooks: (books: Book[]) => void;
  setSelectedBook: (book: Book | null) => void;
  
  // Categories
  categories: Category[];
  selectedCategory: string | null;
  setCategories: (categories: Category[]) => void;
  setSelectedCategory: (categoryId: string | null) => void;
  
  // Search
  searchQuery: string;
  searchResults: SearchResult[];
  isSearching: boolean;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: SearchResult[]) => void;
  setIsSearching: (isSearching: boolean) => void;
  
  // UI State
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
}

export const useLibraryStore = create<LibraryState>((set) => ({
  // Books
  books: [],
  selectedBook: null,
  setBooks: (books) => set({ books }),
  setSelectedBook: (book) => set({ selectedBook: book }),
  
  // Categories
  categories: [],
  selectedCategory: null,
  setCategories: (categories) => set({ categories }),
  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
  
  // Search
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setIsSearching: (isSearching) => set({ isSearching }),
  
  // UI State
  viewMode: 'grid',
  setViewMode: (mode) => set({ viewMode: mode }),
}));
