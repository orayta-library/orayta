import { useState } from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import { Sidebar } from './Sidebar';
import { BookGrid } from '../books/BookGrid';
import { SearchBar } from '../search/SearchBar';
import { PDFViewer } from '../pdf/PDFViewer';
import type { Book } from '@shared/types/book.types';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    height: '100vh',
    backgroundColor: tokens.colorNeutralBackground1,
  },
  sidebar: {
    width: '280px',
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '16px 24px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '24px',
  },
});

/**
 * פריסה ראשית של האפליקציה
 */
export function LibraryLayout() {
  const styles = useStyles();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className={styles.root}>
      <div className={styles.sidebar}>
        <Sidebar onCategorySelect={(category) => console.log(category)} />
      </div>
      
      <div className={styles.main}>
        <div className={styles.header}>
          <SearchBar 
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>
        
        <div className={styles.content}>
          {selectedBook ? (
            <PDFViewer book={selectedBook} onClose={() => setSelectedBook(null)} />
          ) : (
            <BookGrid onBookSelect={setSelectedBook} />
          )}
        </div>
      </div>
    </div>
  );
}
