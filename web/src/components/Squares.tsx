import styles from './Squares.module.css';

export type SquareStatus = 'correct' | 'mistake' | 'fresh';

export interface Square {
  status: SquareStatus;
  /** Name of a section color. Without it, the square uses the color around it. */
  color?: string;
}

/** Small squares that show progress. The same numbers must be next to it as text. */
export function Squares({ squares, columns }: { squares: Square[]; columns: number }) {
  return (
    <span
      className={styles.squares}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {squares.map((square, index) => (
        <span
          key={index}
          className={styles.square}
          data-status={square.status}
          data-color={square.color}
        />
      ))}
    </span>
  );
}
