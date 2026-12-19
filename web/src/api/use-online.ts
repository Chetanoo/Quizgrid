import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

/** Without a connection, TanStack Query holds requests back and sends them later. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
}
