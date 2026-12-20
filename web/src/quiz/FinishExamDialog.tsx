import { useOnline } from '../api/use-online.ts';
import { Button } from '../components/Button.tsx';
import { Dialog } from '../components/Dialog.tsx';
import styles from './QuestionScreen.module.css';

interface Props {
  openCount: number;
  isSending: boolean;
  failed: boolean;
  onFinish: () => void;
  onClose: () => void;
}

/** Finishing can't be undone, so one wrong click must not be enough. */
export function FinishExamDialog({ openCount, isSending, failed, onFinish, onClose }: Props) {
  const online = useOnline();

  return (
    <Dialog
      title="Finish the exam?"
      onClose={onClose}
      actions={
        <>
          {/* close() also gives the focus back to the button that opened the dialog. */}
          <Button
            variant="secondary"
            disabled={isSending}
            onClick={(event) => event.currentTarget.closest('dialog')?.close()}
          >
            Keep going
          </Button>
          <Button onClick={onFinish} disabled={isSending}>
            {isSending ? 'Sending…' : failed ? 'Try again' : 'Finish exam'}
          </Button>
        </>
      }
    >
      <p>
        {openCount > 0 &&
          `${openCount} ${openCount === 1 ? 'question has' : 'questions have'} no answer and will count as skipped, not as correct. `}
        You can’t change your answers after that.
      </p>

      {failed && (
        <p className={styles.notice} role="alert">
          Not sent yet. Your answers are safe on this device, so you can try again.
        </p>
      )}
      {isSending && !online && (
        <p className={styles.notice} role="status">
          You are offline. Your answers will be sent when the connection is back.
        </p>
      )}
    </Dialog>
  );
}
