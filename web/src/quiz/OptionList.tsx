import type { TestQuestion } from '@quizgrid/shared';
import { Icon } from '../components/Icon.tsx';
import { RichText } from '../components/RichText.tsx';
import styles from './OptionList.module.css';
import { optionLetter } from './questions.ts';

interface Props {
  question: TestQuestion;
  /** Show which option is correct */
  revealed: boolean;
  selectedId: number | null;
  onSelect?: ((optionId: number) => void) | undefined;
}

export function OptionList({ question, revealed, selectedId, onSelect }: Props) {
  return (
    <ul className={styles.options}>
      {question.options.map((option, index) => {
        const look = getLook(question, option.id, revealed);
        return (
          <li key={option.id}>
            <button
              type="button"
              className={styles.option}
              data-look={look.name}
              // Not "disabled": that would throw away the keyboard focus right after the answer.
              aria-disabled={!onSelect}
              aria-pressed={onSelect && option.id === selectedId}
              onClick={() => onSelect?.(option.id)}
            >
              <span className={styles.marker}>
                {look.icon ? <Icon name={look.icon} size={18} /> : optionLetter(index)}
              </span>
              <span className={styles.text}>
                {look.label && <span className={styles.label}>{look.label}</span>}
                <RichText text={option.text} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

interface Look {
  name: 'open' | 'quiet' | 'correct' | 'incorrect';
  icon?: 'check' | 'cross';
  label?: string;
}

function getLook(question: TestQuestion, optionId: number, revealed: boolean): Look {
  if (!revealed) return { name: 'open' };

  const chosen = optionId === question.chosenOptionId;
  if (optionId === question.solution?.correctOptionId) {
    const label = chosen ? 'Your answer, correct' : 'Correct answer';
    return { name: 'correct', icon: 'check', label };
  }
  if (chosen) return { name: 'incorrect', icon: 'cross', label: 'Your answer' };
  return { name: 'quiet' };
}
