import { ApiError } from '../api/client.ts';
import { Button } from './Button.tsx';
import styles from './LoadingPage.module.css';
import { MessagePage } from './MessagePage.tsx';
import { Page } from './Page.tsx';

interface Props {
  error: Error | null;
  onRetry: () => void;
}

/** Shown while a page has no data yet, or when loading it failed. */
export function LoadingPage({ error, onRetry }: Props) {
  if (error instanceof ApiError && error.status === 404) {
    return <MessagePage title="Page not found" text={error.message} />;
  }

  if (error) {
    return (
      <Page title="Not loaded">
        <div className={styles.state} role="alert">
          <h1>Could not load this page</h1>
          <p>Check your connection and try again.</p>
          <Button onClick={onRetry}>Try again</Button>
        </div>
      </Page>
    );
  }

  return (
    <Page title="Loading">
      <div className={styles.loading} role="status">
        <p>Loading…</p>
        <p className={styles.slow}>The server is waking up. This can take a minute.</p>
      </div>
    </Page>
  );
}
