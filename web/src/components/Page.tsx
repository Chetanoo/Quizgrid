import type { ReactNode } from 'react';
import styles from './Page.module.css';

interface Props {
  /** Shown in the browser tab */
  title: string;
  children: ReactNode;
}

export function Page({ title, children }: Props) {
  return (
    <main className={styles.page}>
      {/* React moves this into <head>. */}
      <title>{`${title} | Quizgrid`}</title>
      {children}
    </main>
  );
}
