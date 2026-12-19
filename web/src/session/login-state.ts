import { create } from 'zustand';

/**
 * JavaScript can't see the login cookie. The only sign is a 401 from the API, so the app starts as
 * if the user was logged in, and asks for the password after the first 401.
 */
export const useLoginState = create(() => ({ needsLogin: false }));

export function setNeedsLogin(needsLogin: boolean): void {
  useLoginState.setState({ needsLogin });
}
