import { Link, useParams } from 'react-router-dom';
import { gameActivityIds, games } from './gamesData';
import { activities, placeById } from '../../data/content';
import type { ReactNode } from 'react';
import { MemoryGame } from './MemoryGame';
import { MaatGame } from './MaatGame';
import { SenetGame } from './SenetGame';
import { LivesGame } from './LivesGame';
import { QuizGame } from './QuizGame';
import styles from './Games.module.css';

const gameActivities = gameActivityIds.flatMap((id) => activities.filter((a) => a.id === id));

const views: Record<string, () => ReactNode> = {
  memory: () => <MemoryGame />,
  maat: () => <MaatGame />,
  senet: () => <SenetGame />,
  lives: () => <LivesGame />,
  quiz: () => <QuizGame />,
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
        <h3 className={styles.sub}>在景點裡玩</h3>
        <ul className={styles.hubGrid}>
          {gameActivities.map((a) => (
            <li key={a.id}>
              <Link to={`/place/${a.placeId}/${a.id}`} className={styles.hubTile}>
                <span className={styles.hubIcon} aria-hidden="true">
                  {a.icon}
                </span>
                <span className={styles.hubName}>
                  {a.title}
                  <span className={styles.tag}>📍 {placeById.get(a.placeId)?.nameZh}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  return <div key={game.id}>{views[game.id]()}</div>;
}
