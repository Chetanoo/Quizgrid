import type { SectionSummary } from '@quizgrid/shared';
import { ProgressBars } from '../components/ProgressBars.tsx';
import { countCorrect, progressBar, sumSections } from './progress.ts';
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
      bars: [progressBar(section)],
    })),
    {
      id: null,
      name: 'Mix',
      description: 'Random questions from all levels',
      color: 'mix',
      counts: sumSections(sections),
      // One short bar per level, side by side, like on the home page.
      bars: sections.map(progressBar),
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
            <span className={styles.bars}>
              <ProgressBars bars={card.bars} layout={card.id === null ? 'row' : 'stack'} />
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
