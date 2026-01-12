import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { LibraryLayout } from './components/layout/LibraryLayout';
import './styles/global.css';

/**
 * קומפוננטת האפליקציה הראשית
 */
export function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <LibraryLayout />
    </FluentProvider>
  );
}
