import { ButtonLink } from './Button.tsx';
import styles from './MessagePage.module.css';
import { Page } from './Page.tsx';

export function MessagePage({ title, text }: { title: string; text: string }) {
  return (
    <Page title={title}>
      <div className={styles.message}>
        <h1>{title}</h1>
        <p>{text}</p>
        <ButtonLink to="/">All topics</ButtonLink>
      </div>
    </Page>
  );
}
