import type { ReactNode } from 'react';
import { useLoginState } from './login-state.ts';
import { LoginPage } from './LoginPage.tsx';

/** Shows the login instead of the page. The address stays, so after it you are where you were. */
export function RequireLogin({ children }: { children: ReactNode }) {
  const needsLogin = useLoginState((state) => state.needsLogin);
  return needsLogin ? <LoginPage /> : children;
}
