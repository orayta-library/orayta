import { makeStyles, tokens, Card, CardHeader, Text } from '@fluentui/react-components';
import type { Book } from '@shared/types/book.types';

const useStyles = makeStyles({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px',
  },
  card: {
    cursor: 'pointer',
    transition: 'transform 0.2s',
    ':hover': {
      transform: 'translateY(-4px)',
      boxShadow: tokens.shadow8,
    },
  },
});

interface BookGridProps {
  onBookSelect: (book: Book) => void;
}

export function BookGrid({ onBookSelect }: BookGridProps) {
  const styles = useStyles();

  // TODO: Load books from store
  const books: Book[] = [];

  return (
    <div className={styles.grid}>
      {books.map((book) => (
        <Card
          key={book.id}
          className={styles.card}
          onClick={() => onBookSelect(book)}
        >
          <CardHeader
            header={<Text weight="semibold">{book.title}</Text>}
            description={<Text size={200}>{book.author}</Text>}
          />
        </Card>
      ))}
    </div>
  );
}
