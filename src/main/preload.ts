import { contextBridge, ipcRenderer } from 'electron';
import type { SearchParams } from '@shared/types/book.types';

/**
 * API Bridge בין Renderer ל-Main Process
 */
const api = {
  books: {
    getAll: () => ipcRenderer.invoke('books:getAll'),
    getById: (bookId: string) => ipcRenderer.invoke('books:getById', bookId),
  },
  search: {
    query: (params: SearchParams) => ipcRenderer.invoke('search:query', params),
  },
  indexing: {
    start: (directoryPath: string) => ipcRenderer.invoke('indexing:start', directoryPath),
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type ElectronAPI = typeof api;
