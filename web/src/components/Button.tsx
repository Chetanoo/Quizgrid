import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import styles from './Button.module.css';

interface Variant {
  variant?: 'primary' | 'secondary';
}

export function Button({ variant = 'primary', ...props }: ComponentProps<'button'> & Variant) {
  return <button type="button" className={styles.button} data-variant={variant} {...props} />;
}

/** Looks like a button, but goes to another address. */
export function ButtonLink({
  variant = 'primary',
  ...props
}: ComponentProps<typeof Link> & Variant) {
  return <Link className={styles.button} data-variant={variant} {...props} />;
}
