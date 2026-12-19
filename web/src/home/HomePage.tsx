import { Link } from 'react-router';
import { Page } from '../components/Page.tsx';
import { Squares } from '../components/Squares.tsx';
import { progressSquares, sumSections } from '../topics/progress.ts';
import { useTopic } from '../topics/topics.api.ts';
import styles from './HomePage.module.css';
import { UserBar } from './UserBar.tsx';

// A placeholder until there are more topics. Then this list comes from GET /api/topics.
const laterTopics = ['Node and Express', 'Databases', 'AI agents', 'Products and architecture'];

export function HomePage() {
  const { data: react } = useTopic('react');
  const all = react && sumSections(react.sections);

  return (
    <Page title="Choose a topic">
      <UserBar />
      <h1 className={styles.title}>What do you want to practice?</h1>

      <div className={styles.topics}>
        <Link to="/topics/react" className={styles.topic}>
          <span>
            <span className={styles.name}>React</span>
            <span className={styles.progress}>
              {all ? `${all.total - all.fresh} of ${all.total} questions answered` : '\u00a0'}
            </span>
          </span>
          {react && <Squares squares={react.sections.flatMap(progressSquares)} columns={15} />}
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
