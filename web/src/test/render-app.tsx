import { act, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { createQueryClient } from '../api/query-client.ts';
import { App } from '../App.tsx';
import { routes } from '../routes.tsx';

/** Opens the whole app at an address, like a user does. */
export function renderApp(address: string) {
  const queryClient = createQueryClient();
  // Try again after failures, but without the waiting time.
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
    mutations: { retryDelay: 0 },
  });

  const router = createMemoryRouter(routes, { initialEntries: [address] });
  render(<App router={router} queryClient={queryClient} />);

  return {
    user: userEvent.setup(),
    /** The Back button of the browser, or a swipe on the phone */
    goBack: () => act(() => router.navigate(-1)),
    address: () => router.state.location.pathname + router.state.location.search,
  };
}
