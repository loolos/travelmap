import { Link, useParams } from 'react-router-dom';
import { games } from './gamesData';
import type { ReactNode } from 'react';
import { MemoryGame } from './MemoryGame';
import { MaatGame } from './MaatGame';
import { SenetGame } from './SenetGame';
import styles from './Games.module.css';

const views: Record<string, () => ReactNode> = {
  memory: () => <MemoryGame />,
  maat: () => <MaatGame />,
  senet: () => <SenetGame />,
};

export function GamesPage() {
  const { gameId } = useParams();
  const game = games.find((g) => g.id === gameId);
  if (!game)
    return (
      <div>
        <p className={styles.lead}>不用網路也能玩</p>
        <ul className={styles.hubGrid}>
          {games.map((g) => (
            <li key={g.id}>
              <Link to={`/games/${g.id}`} className={styles.hubTile}>
                <span className={styles.hubIcon} aria-hidden="true">
                  {g.icon}
                </span>
                <span className={styles.hubName}>
                  {g.name}
                  <span className={styles.tag}>{g.tag}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  return <div key={game.id}>{views[game.id]()}</div>;
}
