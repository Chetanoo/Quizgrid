import { Link } from 'react-router';
import { LoadingPage } from '../components/LoadingPage.tsx';
import { Page } from '../components/Page.tsx';
import { Squares } from '../components/Squares.tsx';
import { useSession } from '../session/session.api.ts';
import { countCorrect, progressSquares, sumSections } from '../topics/progress.ts';
import { useTopic } from '../topics/topics.api.ts';
import styles from './HomePage.module.css';
import { UserBar } from './UserBar.tsx';

// A placeholder until there are more topics. Then this list comes from GET /api/topics.
const laterTopics = ['Node and Express', 'Databases', 'AI agents', 'Products and architecture'];

export function HomePage() {
  const { data: react, error, refetch } = useTopic('react');
  const { data: session } = useSession();

  // Also keeps this page hidden from visitors who still have to log in.
  if (!react) return <LoadingPage error={error} onRetry={() => void refetch()} />;

  const all = sumSections(react.sections);

  return (
    <Page title="Choose a topic">
      <UserBar name={session?.name} />
      <h1 className={styles.title}>What do you want to practice?</h1>

      <div className={styles.topics}>
        <Link to="/topics/react" className={styles.topic}>
          <span>
            <span className={styles.name}>React</span>
            <span className={styles.progress}>
              {countCorrect(all)} of {all.total} questions correct
            </span>
          </span>
          <Squares squares={react.sections.flatMap(progressSquares)} columns={15} />
        </Link>

        <ul className={styles.later}>
          {laterTopics.map((topic) => (
            <li key={topic}>
              <span>{topic}</span>
              <span className={styles.progress}>Later</span>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
