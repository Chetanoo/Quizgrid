import type { SubmitEvent } from 'react';
import { ApiError } from '../api/client.ts';
import { Button } from '../components/Button.tsx';
import { Page } from '../components/Page.tsx';
import styles from './LoginPage.module.css';
import { useLogin } from './session.api.ts';

export function LoginPage() {
  const login = useLogin();

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password');
    if (typeof password === 'string') login.mutate({ password });
  }

  return (
    <Page title="Log in">
      <form className={styles.form} onSubmit={submit}>
        <div>
          <h1 className={styles.title}>Quizgrid</h1>
          <p className={styles.hint}>Enter your password once on each device.</p>
        </div>

        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={styles.input}
            aria-invalid={login.isError}
            aria-describedby="login-error"
          />
          <p id="login-error" role="alert" className={styles.error}>
            {login.error && describeError(login.error)}
          </p>
        </div>

        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? 'Opening…' : 'Open the quiz'}
        </Button>
      </form>
    </Page>
  );
}

function describeError(error: Error): string {
  return error instanceof ApiError && error.status < 500
    ? `${error.message}.`
    : 'Could not reach the server. Check your connection and try again.';
}
