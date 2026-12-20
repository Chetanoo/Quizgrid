import { screen, waitFor, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { renderApp } from '../test/render-app.tsx';

const link = (name: string) => screen.findByRole('link', { name });
const heading = (name: string) => screen.findByRole('heading', { name });

test('from the topic page to the guide and back to the same level', async () => {
  const { user, address } = renderApp('/topics/react?section=2');

  await user.click(await link('Read the Mid guide'));
  expect(await heading('Mid guide')).toBeInTheDocument();
  expect(await screen.findByText('Intro to Mid.')).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'Yes' })).toBeInTheDocument();

  // Another level
  await user.click(await link('Junior'));
  expect(await screen.findByText('Intro to Junior.')).toBeInTheDocument();
  expect(await link('Junior')).toHaveAttribute('aria-current', 'page');

  await user.click(await link('Go to the Junior quiz'));
  expect(await screen.findByRole('radio', { name: /Junior/ })).toBeChecked();
  expect(address()).toBe('/topics/react?section=1');
});

test('a mix offers the guides too', async () => {
  const { user } = renderApp('/topics/react?section=mix');

  await user.click(await link('Read the guides'));

  expect(await heading('Junior guide')).toBeInTheDocument();
});

test('the address can point to a heading', async () => {
  const scrolledTo: string[] = [];
  Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
    scrolledTo.push(this.id);
  });
  renderApp('/topics/react/guides/1#keys-in-lists');

  expect(await heading('Keys in lists')).toHaveAttribute('id', 'keys-in-lists');
  await waitFor(() => expect(scrolledTo).toContain('keys-in-lists'));

  const contents = within(screen.getByRole('navigation', { name: 'On this page' }));
  expect(contents.getByRole('link', { name: 'Keys in lists' })).toHaveAttribute(
    'href',
    '/topics/react/guides/1#keys-in-lists',
  );
});

test('the answer to a check question is hidden until it is opened', async () => {
  const { user } = renderApp('/topics/react/guides/1');

  const question = await screen.findByText('Is an index a good key?');
  const answer = screen.getByText('Only for a list that never changes.');
  expect(answer).not.toBeVisible();
  await user.click(question);

  expect(answer).toBeVisible();
  expect(screen.getByText('A normal item').closest('details')).toBeNull();
});
