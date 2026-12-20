import { useRef, useState } from 'react';
import { useBlocker, useNavigate } from 'react-router';
import { Button } from '../components/Button.tsx';
import { Dialog } from '../components/Dialog.tsx';
import { useBackRequest } from './use-back-request.ts';

interface Props {
  title: string;
  /** What happens to the answers */
  text: string;
  /** Without answers there is nothing to continue, so nobody has to be asked. */
  hasAnswers: boolean;
  /** Where to go if there is no page to go back to */
  topicPage: string;
}

/** Asks before the user leaves a running test: with a link, the Back button or a swipe. */
export function LeaveTestDialog({ title, text, hasAnswers, topicPage }: Props) {
  const navigate = useNavigate();
  const isLeaving = useRef(false);

  // The router stops every change of the page here. Going to another question or to the results
  // keeps the same pathname, so that is always allowed.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasAnswers && !isLeaving.current && currentLocation.pathname !== nextLocation.pathname,
  );
  const isBlocked = blocker.state === 'blocked';

  // Android: here the browser has not gone back yet, so there is nothing to block.
  const [isBackRequested, setIsBackRequested] = useState(false);
  useBackRequest(hasAnswers && !isBlocked && !isBackRequested, () => setIsBackRequested(true));

  if (!isBlocked && !isBackRequested) return null;

  function stay() {
    if (isBlocked) blocker.reset();
    setIsBackRequested(false);
  }

  async function leave() {
    if (isBlocked) {
      blocker.proceed();
      return;
    }
    isLeaving.current = true;
    // A test that was opened directly, for example from a link, has no page before it.
    await (window.history.length > 1 ? navigate(-1) : navigate(topicPage, { replace: true }));
  }

  return (
    <Dialog
      title={title}
      onClose={stay}
      actions={
        <>
          <Button variant="secondary" onClick={() => void leave()}>
            Leave
          </Button>
          <Button onClick={stay}>Stay</Button>
        </>
      }
    >
      <p>{text}</p>
    </Dialog>
  );
}
