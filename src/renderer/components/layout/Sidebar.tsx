import { makeStyles, tokens, Tree, TreeItem, TreeItemLayout } from '@fluentui/react-components';
import { Book24Regular, FolderOpen24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  root: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    padding: '16px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  title: {
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
});

interface SidebarProps {
  onCategorySelect: (category: string) => void;
}

export function Sidebar({ onCategorySelect }: SidebarProps) {
  const styles = useStyles();

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div className={styles.title}>קטגוריות</div>
      </div>
      <div className={styles.content}>
        <Tree aria-label="קטגוריות ספרים">
          <TreeItem itemType="branch">
            <TreeItemLayout iconBefore={<FolderOpen24Regular />}>
              תנ"ך
            </TreeItemLayout>
            <Tree>
              <TreeItem itemType="leaf">
                <TreeItemLayout iconBefore={<Book24Regular />}>תורה</TreeItemLayout>
              </TreeItem>
              <TreeItem itemType="leaf">
                <TreeItemLayout iconBefore={<Book24Regular />}>נביאים</TreeItemLayout>
              </TreeItem>
            </Tree>
          </TreeItem>
        </Tree>
      </div>
    </div>
  );
}
