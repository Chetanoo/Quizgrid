import { useLogout } from '../session/session.api.ts';
import styles from './UserBar.module.css';

export function UserBar({ name }: { name: string | undefined }) {
  const logout = useLogout();

  return (
    <div className={styles.bar}>
      <span className={styles.name}>{name}</span>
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
