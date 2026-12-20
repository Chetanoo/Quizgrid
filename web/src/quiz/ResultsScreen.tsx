import type { TestQuestion, TestResponse, TestResult } from '@quizgrid/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { BackLink } from '../components/BackLink.tsx';
import { Button, ButtonLink } from '../components/Button.tsx';
import { Icon } from '../components/Icon.tsx';
import { Page } from '../components/Page.tsx';
import { RichText } from '../components/RichText.tsx';
import { getStatus, type QuestionStatus, statusIcons } from './questions.ts';
import { QuestionSquare } from './QuestionSquare.tsx';
import { useRetryIncorrect } from './quiz.api.ts';
import styles from './ResultsScreen.module.css';

interface Props {
  test: TestResponse;
  result: TestResult;
}

type Filter = 'all' | 'incorrect' | 'skipped' | 'correct';

export function ResultsScreen({ test, result }: Props) {
  const isMix = test.section === null;
  const topicPage = `/topics/${test.topic.slug}?section=${test.section?.id ?? 'mix'}`;

  return (
    <Page title="Results">
      <header className={styles.top}>
        <BackLink to={topicPage}>{test.topic.name}</BackLink>
        <span className={styles.muted}>
          {test.topic.name} {test.mode}, {test.section?.name ?? 'mix'}
        </span>
      </header>

      <div className={styles.columns}>
        <section className={styles.score}>
          <div>
            <h1 className={styles.total}>
              {result.correct} of {result.total} correct
            </h1>
            {isMix && result.correct < result.total && (
              <p className={styles.muted}>Weakest: {findWeakest(result.sections).join(' and ')}</p>
            )}
          </div>

          {result.sections.map((section) => (
            <div key={section.name} className={styles.section} data-color={section.color}>
              {isMix && (
                <p className={styles.sectionScore}>
                  <span className={styles.sectionName}>{section.name}</span>
                  <span className={styles.muted}>
                    {section.correct} of {section.total}
                  </span>
                </p>
              )}
              <div className={styles.squares} data-wide={!isMix}>
                {test.questions
                  .filter((question) => question.section.name === section.name)
                  .map((question) => (
                    <QuestionSquare key={question.id} question={question} finished />
                  ))}
              </div>
            </div>
          ))}

          <NextSteps test={test} topicPage={topicPage} />
        </section>

        <AnswerList test={test} />
      </div>
    </Page>
  );
}

function NextSteps({ test, topicPage }: { test: TestResponse; topicPage: string }) {
  const retry = useRetryIncorrect(test.id);
  const toRetry = [
    { name: 'incorrect', count: countStatus(test.questions, 'incorrect') },
    { name: 'skipped', count: countStatus(test.questions, 'skipped') },
  ].filter(({ count }) => count > 0);
  const label = toRetry.map(({ name, count }) => `${count} ${name}`).join(' and ');

  return (
    <div className={styles.steps}>
      {toRetry.length > 0 && (
        <Button disabled={retry.isPending} onClick={() => retry.mutate()}>
          {retry.isPending ? 'Starting…' : `Retry ${label}`}
        </Button>
      )}
      <ButtonLink to={topicPage} variant={toRetry.length > 0 ? 'secondary' : 'primary'}>
        New test
      </ButtonLink>
      {retry.error && (
        <p className={styles.error} role="alert">
          Could not start the test. {retry.error.message}.
        </p>
      )}
    </div>
  );
}

function AnswerList({ test }: { test: TestResponse }) {
  const [filter, setFilter] = useState<Filter>('all');

  const rows = test.questions.map((question) => {
    const status = getStatus(question, true);
    return { question, status, icon: statusIcons[status] };
  });
  const skipped = countStatus(test.questions, 'skipped');
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: `All ${rows.length}` },
    { value: 'incorrect', label: `Incorrect ${countStatus(test.questions, 'incorrect')}` },
    ...(skipped > 0 ? [{ value: 'skipped' as const, label: `Skipped ${skipped}` }] : []),
    { value: 'correct', label: `Correct ${countStatus(test.questions, 'correct')}` },
  ];

  return (
    <section className={styles.answers}>
      <div className={styles.answersTop}>
        <h2 className={styles.answersTitle}>Your answers</h2>
        <div className={styles.filters}>
          {filters.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={styles.filter}
              aria-pressed={value === filter}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className={styles.rows}>
        {rows
          .filter((row) => filter === 'all' || row.status === filter)
          .map(({ question, status, icon }) => (
            <li key={question.id}>
              <Link to={`?q=${question.position}`} className={styles.row} data-status={status}>
                <span className={styles.icon} role="img" aria-label={status}>
                  {icon && <Icon name={icon} size={18} />}
                </span>
                <span className={styles.number}>{question.position}</span>
                <span className={styles.text}>
                  <RichText text={question.text} />
                </span>
                {test.section === null && (
                  <span className={styles.rowSection} data-color={question.section.color}>
                    {question.section.name}
                  </span>
                )}
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}

function countStatus(questions: TestQuestion[], status: QuestionStatus): number {
  return questions.filter((question) => getStatus(question, true) === status).length;
}

/** The one or two sections with the lowest share of correct answers. */
function findWeakest(sections: TestResult['sections']): string[] {
  const share = (section: { correct: number; total: number }) => section.correct / section.total;
  return sections
    .filter((section) => section.correct < section.total)
    .toSorted((a, b) => share(a) - share(b))
    .slice(0, 2)
    .map((section) => section.name);
}
