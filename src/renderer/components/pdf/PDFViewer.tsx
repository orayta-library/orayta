import { makeStyles, tokens, Button } from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import type { Book } from '@shared/types/book.types';

const useStyles = makeStyles({
  root: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  viewer: {
    flex: 1,
    overflow: 'auto',
    backgroundColor: tokens.colorNeutralBackground3,
  },
});

interface PDFViewerProps {
  book: Book;
  onClose: () => void;
}

export function PDFViewer({ book, onClose }: PDFViewerProps) {
  const styles = useStyles();

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div>{book.title}</div>
        <Button
          appearance="subtle"
          icon={<Dismiss24Regular />}
          onClick={onClose}
        />
      </div>
      <div className={styles.viewer}>
        {/* TODO: Implement PDF rendering */}
      </div>
    </div>
  );
}
