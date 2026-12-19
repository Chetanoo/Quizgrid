import type { ReactNode } from 'react';
import styles from './RadioCard.module.css';

interface Props {
  /** Cards with the same group name belong together: only one can be selected. */
  group: string;
  checked: boolean;
  onSelect: () => void;
  className?: string | undefined;
  color?: string;
  children: ReactNode;
}

/** A real radio button that looks like a card, so the arrow keys work for free. */
export function RadioCard({ group, checked, onSelect, className = '', color, children }: Props) {
  return (
    <label className={`${styles.card} ${className}`} data-color={color}>
      <input
        type="radio"
        name={group}
        className={styles.input}
        checked={checked}
        onChange={onSelect}
      />
      {children}
    </label>
  );
}
