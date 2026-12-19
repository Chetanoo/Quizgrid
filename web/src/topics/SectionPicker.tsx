import type { SectionSummary } from '@quizgrid/shared';
import { Squares, type Square } from '../components/Squares.tsx';
import { mixSquares, progressSquares, sumSections } from './progress.ts';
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
      fresh: section.fresh,
      // Without a color, a square takes the color of the card, also when the card is selected.
      squares: progressSquares(section).map(({ filled }): Square => ({ filled })),
    })),
    {
      id: null,
      name: 'Mix',
      description: 'Random questions from all levels',
      color: 'mix',
      fresh: sumSections(sections).fresh,
      squares: mixSquares(sections),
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
              <Squares squares={card.squares} columns={5} />
            </span>
            <span className={styles.fresh}>
              {card.fresh > 0 ? `${card.fresh} fresh` : 'All answered'}
            </span>
          </RadioCard>
        ))}
      </div>
    </fieldset>
  );
}
