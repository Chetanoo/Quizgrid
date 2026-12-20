import type { SectionSummary } from '@quizgrid/shared';
import { Squares } from '../components/Squares.tsx';
import {
  countColumns,
  countCorrect,
  mixSquares,
  progressSquares,
  sumSections,
} from './progress.ts';
import { RadioCard } from './RadioCard.tsx';
import styles from './SectionPicker.module.css';

interface Props {
  sections: SectionSummary[];
  /** null = mix */
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

export function SectionPicker({ sections, selectedId, onSelect }: Props) {
  const cards = [
    ...sections.map((section) => ({
      id: section.id,
      name: section.name,
      description: section.description,
      color: section.color,
      counts: section,
      squares: progressSquares(section),
      columns: countColumns(section),
    })),
    {
      id: null,
      name: 'Mix',
      description: 'Random questions from all levels',
      color: 'mix',
      counts: sumSections(sections),
      squares: mixSquares(sections),
      columns: sections.length,
    },
  ];

  return (
    <fieldset>
      <legend className={styles.legend}>Level</legend>
      <div className={styles.sections}>
        {cards.map((card) => (
          <RadioCard
            key={card.name}
            group="section"
            checked={card.id === selectedId}
            onSelect={() => onSelect(card.id)}
            className={styles.section}
            color={card.color}
          >
            <span className={styles.name}>{card.name}</span>
            <span className={styles.description}>{card.description}</span>
            <span className={styles.squares}>
              <Squares squares={card.squares} columns={card.columns} />
            </span>
            <span className={styles.correct}>
              {countCorrect(card.counts)} of {card.counts.total} correct
            </span>
          </RadioCard>
        ))}
      </div>
    </fieldset>
  );
}
