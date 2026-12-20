import { useParams, useSearchParams } from 'react-router';
import { BackLink } from '../components/BackLink.tsx';
import { ButtonLink } from '../components/Button.tsx';
import { LoadingPage } from '../components/LoadingPage.tsx';
import { Page } from '../components/Page.tsx';
import { useStartTest } from '../quiz/quiz.api.ts';
import { ContinueCard } from './ContinueCard.tsx';
import { sumSections } from './progress.ts';
import { ProgressSummary } from './ProgressSummary.tsx';
import { RadioCard } from './RadioCard.tsx';
import { SectionPicker } from './SectionPicker.tsx';
import { describeChoice, readSettings } from './settings.ts';
import styles from './TopicPage.module.css';
import { useTopic } from './topics.api.ts';

export function TopicPage() {
  const { slug = '' } = useParams();
  const { data: topic, error, refetch } = useTopic(slug);
  const [params, setParams] = useSearchParams();
  const startTest = useStartTest();

  if (!topic) return <LoadingPage error={error} onRetry={() => void refetch()} />;

  const settings = readSettings(params, topic);
  const { section, source, mode } = settings;
  const { name, counts, testLength } = describeChoice(topic, settings);

  // A mix has no guide of its own, so it opens the first one. The others are one click away.
  const guide = (section ? [section] : topic.sections).find(({ hasGuide }) => hasGuide);

  function change(key: 'section' | 'source' | 'mode', value: string) {
    setParams(
      (current) => {
        current.set(key, value);
        return current;
      },
      {
        replace: true, // Back leaves the page instead of undoing each click
        preventScrollReset: true,
        flushSync: true, // without it, the old card looks selected again for a moment
      },
    );
  }

  const sources = [
    { value: 'all', name: 'All', text: `${counts.total} questions` },
    { value: 'fresh', name: 'Fresh', text: `${counts.fresh} not seen` },
    { value: 'mistakes', name: 'Mistakes', text: `${counts.mistakes} to retry` },
  ];
  const questionCount = testLength === 1 ? '1 question' : `${testLength} questions`;

  return (
    <Page title={topic.name}>
      <header>
        <BackLink to="/">All topics</BackLink>
        <h1 className={styles.title}>{topic.name}</h1>
        <ProgressSummary counts={sumSections(topic.sections)} />
      </header>

      {topic.unfinishedTest && <ContinueCard test={topic.unfinishedTest} />}

      <SectionPicker
        sections={topic.sections}
        selectedId={section?.id ?? null}
        onSelect={(id) => change('section', id === null ? 'mix' : String(id))}
      />

      {guide && (
        <div className={styles.guide}>
          <ButtonLink to={`/topics/${topic.slug}/guides/${guide.id}`} variant="secondary">
            {section ? `Read the ${section.name} guide` : 'Read the guides'}
          </ButtonLink>
        </div>
      )}

      <div className={styles.row} data-color={section?.color ?? 'mix'}>
        <fieldset>
          <legend className={styles.legend}>Questions</legend>
          <div className={styles.three}>
            {sources.map((option) => (
              <RadioCard
                key={option.value}
                group="source"
                checked={option.value === source}
                onSelect={() => change('source', option.value)}
              >
                <span className={styles.name}>{option.name}</span>
                <span className={styles.hint}>{option.text}</span>
              </RadioCard>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={styles.legend}>Mode</legend>
          <div className={styles.two}>
            <RadioCard
              group="mode"
              checked={mode === 'practice'}
              onSelect={() => change('mode', 'practice')}
            >
              <span className={styles.name}>Practice</span>
              <span className={styles.hint}>Answers as you go</span>
            </RadioCard>
            <RadioCard
              group="mode"
              checked={mode === 'exam'}
              onSelect={() => change('mode', 'exam')}
            >
              <span className={styles.name}>Exam</span>
              <span className={styles.hint}>Results at the end</span>
            </RadioCard>
          </div>
        </fieldset>

        {testLength > 0 ? (
          <button
            type="button"
            className={styles.start}
            disabled={startTest.isPending}
            onClick={() =>
              startTest.mutate({
                topicId: topic.id,
                sectionId: section?.id ?? null,
                source,
                mode,
              })
            }
          >
            <span>{startTest.isPending ? 'Starting…' : `Start ${mode}`}</span>
            <span className={styles.hint}>
              {name}, {questionCount}
            </span>
          </button>
        ) : (
          <p className={styles.empty}>
            {source === 'fresh'
              ? `You have answered every ${name} question. Choose All or Mistakes.`
              : `No mistakes to retry in ${name}. Choose All or Fresh.`}
          </p>
        )}
      </div>

      {startTest.error && (
        <p className={styles.error} role="alert">
          Could not start the test. {startTest.error.message}.
        </p>
      )}
    </Page>
  );
}
