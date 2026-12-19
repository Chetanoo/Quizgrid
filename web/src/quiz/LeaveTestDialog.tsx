import { useBlocker } from 'react-router';
import { Button } from '../components/Button.tsx';
import { Dialog } from '../components/Dialog.tsx';

interface Props {
  title: string;
  /** What happens to the answers */
  text: string;
  /** Without answers there is nothing to continue, so nobody has to be asked. */
  hasAnswers: boolean;
}

/** Asks before the user leaves a running test: with a link, the Back button or a swipe. */
export function LeaveTestDialog({ title, text, hasAnswers }: Props) {
  // The router stops every change of the page here. Going to another question or to the results
  // keeps the same pathname, so that is always allowed.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasAnswers && currentLocation.pathname !== nextLocation.pathname,
  );

  if (blocker.state !== 'blocked') return null;

  return (
    <Dialog
      title={title}
      onClose={() => blocker.reset()}
      actions={
        <>
          <Button variant="secondary" onClick={() => blocker.proceed()}>
            Leave
          </Button>
          <Button onClick={() => blocker.reset()}>Stay</Button>
        </>
      }
    >
      <p>{text}</p>
    </Dialog>
  );
}
