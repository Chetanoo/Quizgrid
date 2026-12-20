import { LoadingPage } from '../components/LoadingPage.tsx';
import { Page } from '../components/Page.tsx';
import { useSession } from '../session/session.api.ts';
import { useTopics } from '../topics/topics.api.ts';
import styles from './HomePage.module.css';
import { TopicCard } from './TopicCard.tsx';
import { UserBar } from './UserBar.tsx';

// Not in the database yet, only a promise.
const laterTopics = ['AI agents', 'Products and architecture'];

export function HomePage() {
  const { data: topics, error, refetch } = useTopics();
  const { data: session } = useSession();

  // Also keeps this page hidden from visitors who still have to log in.
  if (!topics) return <LoadingPage error={error} onRetry={() => void refetch()} />;

  return (
    <Page title="Choose a topic">
      <UserBar name={session?.name} />
      <h1 className={styles.title}>What do you want to practice?</h1>

      <div className={styles.topics}>
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}

        <ul className={styles.later}>
          {laterTopics.map((topic) => (
            <li key={topic}>
              <span>{topic}</span>
              <span className={styles.hint}>Later</span>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}
