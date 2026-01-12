import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { DatabaseManager } from './database/DatabaseManager';
import { BookRepository } from './database/BookRepository';
import { SearchRepository } from './database/SearchRepository';
import { IndexingService } from './services/IndexingService';

let mainWindow: BrowserWindow | null = null;
let dbManager: DatabaseManager;
let bookRepository: BookRepository;
let searchRepository: SearchRepository;
let indexingService: IndexingService;

/**
 * יצירת חלון ראשי
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
}

/**
 * אתחול מסד הנתונים
 */
function initializeDatabase() {
  dbManager = new DatabaseManager();
  dbManager.connect();
  
  bookRepository = new BookRepository(dbManager);
  searchRepository = new SearchRepository(dbManager, bookRepository);
  indexingService = new IndexingService(dbManager);
}

/**
 * רישום IPC handlers
 */
function registerIPCHandlers() {
  // Books
  ipcMain.handle('books:getAll', async () => {
    return bookRepository.findAll();
  });

  ipcMain.handle('books:getById', async (_, bookId: string) => {
    return bookRepository.findById(bookId);
  });

  // Search
  ipcMain.handle('search:query', async (_, params) => {
    return searchRepository.search(params);
  });

  // Indexing
  ipcMain.handle('indexing:start', async (_, directoryPath: string) => {
    return indexingService.indexDirectory(directoryPath);
  });
}

// App lifecycle
app.whenReady().then(() => {
  initializeDatabase();
  registerIPCHandlers();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    dbManager.close();
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
