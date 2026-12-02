import { useEffect, useState } from 'react';
import { OutLink } from '../../app/OutLink';
import { assetUrl, deities } from '../../data/content';
import { deal, done, flip, newGame, settle, stars, type MemoryState } from '../../games/memory';
import pages from '../Pages.module.css';
import { GameHead } from './GameHead';
import styles from './Games.module.css';

const PAIRS = 6;
const BEST_KEY = 'travelmap-memory-best';
const deityById = new Map(deities.map((d) => [d.id, d]));

function readBest(): number | null {
  try {
    const v = Number(localStorage.getItem(BEST_KEY));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
}

const fresh = () =>
  newGame(
    deal(
      deities.map((d) => d.id),
      PAIRS,
    ),
  );

export function MemoryGame() {
  const [s, setS] = useState<MemoryState>(fresh);
  const [last, setLast] = useState<string | null>(null);
  const [best, setBest] = useState<number | null>(readBest);
  const finished = done(s);

  // Turn a mismatched pair back over after a moment.
  useEffect(() => {
    if (s.up.length !== 2) return;
    const t = setTimeout(() => setS(settle), 900);
    return () => clearTimeout(t);
  }, [s]);

  useEffect(() => {
    if (!finished) return;
    if (best === null || s.moves < best) {
      setBest(s.moves);
      try {
        localStorage.setItem(BEST_KEY, String(s.moves));
      } catch {
        /* private mode */
      }
    }
    // Only when the game finishes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const tap = (i: number) => {
    const n = flip(s, i);
    if (n === s) return;
    if (n.matched.size > s.matched.size) setLast(s.cards[i].deityId);
    setS(n);
  };

  const restart = () => {
    setS(fresh());
    setLast(null);
  };

  const lastDeity = last ? deityById.get(last) : undefined;

  return (
    <div>
      <GameHead id="memory">
        翻 <strong>{s.moves}</strong> 次
      </GameHead>

      <ul className={styles.cards}>
        {s.cards.map((c, i) => {
          const d = deityById.get(c.deityId)!;
          const matched = s.matched.has(c.deityId);
          const open = matched || s.up.includes(i);
          return (
            <li key={c.key}>
              <button
                type="button"
                className={`${styles.card} ${open ? styles.flipped : ''} ${matched ? styles.matched : ''}`}
                aria-label={open ? (c.face === 'pic' ? `${d.nameZh}的圖像` : d.nameZh) : `第 ${i + 1} 張牌`}
                aria-pressed={open}
                onClick={() => tap(i)}
              >
                <span className={styles.inner}>
                  <span className={`${styles.side} ${styles.backSide}`} aria-hidden="true">
                    ☥
                  </span>
                  <span className={`${styles.side} ${styles.faceSide}`}>
                    {c.face === 'pic' ? (
                      d.assetId ? (
                        <img className={styles.cardImg} src={assetUrl(d.assetId)} alt="" draggable={false} />
                      ) : (
                        <span className={styles.cardIcon}>{d.icon}</span>
                      )
                    ) : (
                      <>
                        <span className={styles.cardIcon} aria-hidden="true">
                          {d.icon}
                        </span>
                        <span className={styles.cardName}>{d.nameZh}</span>
                      </>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {lastDeity && !finished && (
        <p className={styles.note} aria-live="polite">
          ✓ {lastDeity.icon} <strong>{lastDeity.nameZh}</strong>：{lastDeity.look}
        </p>
      )}

      {finished && (
        <div className={styles.result} aria-live="polite">
          <p className={styles.big}>{'★'.repeat(stars(s.moves, PAIRS)) + '☆'.repeat(3 - stars(s.moves, PAIRS))}</p>
          <p>
            翻了 {s.moves} 次全部配對成功{best !== null && `（最佳 ${best} 次）`}
          </p>
          <div className={styles.row} style={{ justifyContent: 'center' }}>
            <button type="button" className={pages.primary} onClick={restart}>
              再玩一次
            </button>
            <OutLink to="/deities" className={styles.chip}>
              🏺 神祇圖鑑
            </OutLink>
          </div>
        </div>
      )}

      <details className={styles.rules}>
        <summary>怎麼玩</summary>
        <ul>
          <li>每位神有兩張牌：一張是神像、一張是名字。</li>
          <li>一次翻兩張，神像和名字對上就留著；不對會蓋回去。</li>
          <li>每局隨機抽 {PAIRS} 位神，翻越少次越厲害。</li>
          <li>配對成功後下方會提示怎麼認這位神，到神殿牆上可以試著找找看。</li>
        </ul>
      </details>
    </div>
  );
}
