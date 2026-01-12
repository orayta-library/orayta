import { SearchBox, makeStyles } from '@fluentui/react-components';
import { Search24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  root: {
    width: '100%',
    maxWidth: '600px',
  },
});

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const styles = useStyles();

  return (
    <SearchBox
      className={styles.root}
      placeholder="חיפוש ספרים או תוכן..."
      value={value}
      onChange={(_, data) => onChange(data.value)}
      contentBefore={<Search24Regular />}
    />
  );
}
