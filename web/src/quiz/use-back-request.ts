import { useEffect, useEffectEvent } from 'react';

// TypeScript doesn't know this browser feature yet.
declare global {
  interface Window {
    CloseWatcher?: new () => { onclose: (() => void) | null; destroy: () => void };
  }
}

/**
 * Chrome on Android shows a preview of the previous page when the user goes back, and no code can
 * hide it. A CloseWatcher gets the Back button or the swipe instead, so the browser doesn't start
 * to go back at all. Other browsers don't have it, and nothing happens there.
 */
export function useBackRequest(active: boolean, onBack: () => void): void {
  const handleBack = useEffectEvent(onBack);

  useEffect(() => {
    // With a mouse, a CloseWatcher would react to the Escape key.
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!active || !isTouch || !window.CloseWatcher) return;

    // It works only once. After "Stay", "active" changes and the effect creates a new one.
    const watcher = new window.CloseWatcher();
    watcher.onclose = () => handleBack();
    return () => watcher.destroy();
  }, [active]);
}
