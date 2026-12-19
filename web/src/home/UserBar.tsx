import { useLogout, useSession } from '../session/session.api.ts';
import styles from './UserBar.module.css';

export function UserBar() {
  const { data: session } = useSession();
  const logout = useLogout();

  return (
    <div className={styles.bar}>
      <span className={styles.name}>{session?.name}</span>
      <button
        type="button"
        className={styles.logout}
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        Log out
      </button>
    </div>
  );
}
