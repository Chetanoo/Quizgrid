import { useId, type ReactNode } from 'react';
import styles from './Dialog.module.css';

interface Props {
  title: string;
  children: ReactNode;
  /** The buttons at the bottom */
  actions: ReactNode;
  /** Called after the dialog closes, also with Escape */
  onClose: () => void;
}

/** A question that must be answered first. Render it to open it, and remove it to close it. */
export function Dialog({ title, children, actions, onClose }: Props) {
  const titleId = useId();

  return (
    <dialog ref={showModal} className={styles.dialog} aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <div className={styles.actions}>{actions}</div>
    </dialog>
  );
}

/** showModal() keeps the focus inside and blocks the page behind. */
function showModal(dialog: HTMLDialogElement | null) {
  dialog?.showModal();
}
