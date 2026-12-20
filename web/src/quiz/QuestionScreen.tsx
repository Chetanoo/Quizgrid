import type { TestQuestion, TestResponse } from '@quizgrid/shared';
import type { ReactNode } from 'react';
import { Page } from '../components/Page.tsx';
import { RichText } from '../components/RichText.tsx';
import { OptionList } from './OptionList.tsx';
import { QuestionNav } from './QuestionNav.tsx';
import styles from './QuestionScreen.module.css';

interface Props {
  test: TestResponse;
  question: TestQuestion;
  title: string;
  back: ReactNode;
  /** A button in the top right corner */
  action?: ReactNode;
  /** Selected, but not checked yet */
  selectedId?: number | null;
  /** Without it, the options can't be clicked. */
  onSelect?: ((optionId: number) => void) | undefined;
  /** A short message above the options */
  note?: string | undefined;
  /** Everything below the options */
  children: ReactNode;
}

/** The layout that practice and review share. */
export function QuestionScreen({
  test,
  question,
  title,
  back,
  action,
  selectedId = null,
  onSelect,
  note,
  children,
}: Props) {
  const finished = test.result !== null;

  return (
    <Page title={`Question ${question.position}`}>
      <header className={styles.top}>
        {back}
        <span className={styles.title} data-with-action={Boolean(action)}>
          {title}
        </span>
        {action}
      </header>

      <QuestionNav questions={test.questions} current={question.position} finished={finished} />

      <div className={styles.columns} data-color={question.section.color}>
        <section className={styles.question}>
          <p className={styles.section}>{question.section.name}</p>
          {/* The key makes a new heading for each question, and a new heading gets the focus. */}
          <h1 key={question.id} ref={focus} tabIndex={-1} className={styles.text}>
            <RichText text={question.text} />
          </h1>
          {question.code && <pre className={styles.code}>{question.code}</pre>}
        </section>

        <div className={styles.answers}>
          {note && <p className={styles.note}>{note}</p>}
          <OptionList
            question={question}
            revealed={finished || question.chosenOptionId !== null}
            selectedId={selectedId}
            onSelect={onSelect}
          />
          {children}
        </div>
      </div>
    </Page>
  );
}

function focus(heading: HTMLElement | null) {
  heading?.focus({ preventScroll: true });
}
