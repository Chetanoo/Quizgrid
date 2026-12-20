import styles from './ProgressBars.module.css';

export interface Bar {
  total: number;
  correct: number;
  mistakes: number;
  /** Name of a section color. Without it, the bar uses the color around it. */
  color?: string;
}

export type BarPart = 'correct' | 'mistake' | 'fresh';

/** Shares of the bar in percent. The rest of the bar is fresh. */
export function barWidths({ total, correct, mistakes }: Omit<Bar, 'color'>) {
  const percent = (count: number) => (total > 0 ? (count / total) * 100 : 0);
  return { correct: percent(correct), mistake: percent(mistakes) };
}

/**
 * One bar per section. A bar has the same length whatever the number of questions.
 * Correct first, then the mistakes, then the fresh rest. The same numbers must be next to it as text.
 * `row` puts the bars side by side, `stack` puts them under each other.
 */
export function ProgressBars({
  bars,
  layout = 'stack',
}: {
  bars: Bar[];
  layout?: 'stack' | 'row';
}) {
  return (
    <span className={styles.bars} data-layout={layout} aria-hidden="true">
      {bars.map((bar, index) => {
        const widths = barWidths(bar);
        return (
          <span key={index} className={styles.bar} data-color={bar.color}>
            <span className={styles.correct} style={{ width: `${widths.correct}%` }} />
            <span className={styles.mistake} style={{ width: `${widths.mistake}%` }} />
          </span>
        );
      })}
    </span>
  );
}

/** A small piece of a bar, to explain its parts next to the numbers. */
export function BarSwatch({ part }: { part: BarPart }) {
  return <span className={styles.swatch} data-part={part} aria-hidden="true" />;
}
