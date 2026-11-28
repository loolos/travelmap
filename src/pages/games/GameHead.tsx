import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { games } from './gamesData';
import styles from './Games.module.css';

/** Shared header: back to the game list, title, and a score slot. */
export function GameHead({ id, children }: { id: string; children?: ReactNode }) {
  const navigate = useNavigate();
  const g = games.find((x) => x.id === id)!;
  return (
    <div className={styles.head}>
      <button type="button" className={styles.back} onClick={() => navigate('/games')} aria-label="遊戲列表">
        ‹
      </button>
      <h2 className={styles.title}>
        {g.icon} {g.name}
      </h2>
      {children && <span className={styles.score}>{children}</span>}
    </div>
  );
}
