import { useState } from 'react';
import { OutLink } from '../../app/OutLink';
import { newQuiz, quizTitle, type QuizQuestion } from '../quizData';
import pages from '../Pages.module.css';
import { GameHead } from './GameHead';
import styles from './Games.module.css';

const BEST_KEY = 'travelmap-quiz-best';

function readBest(): number | null {
  try {
    const v = localStorage.getItem(BEST_KEY);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

interface State {
  qs: QuizQuestion[];
  i: number;
  picked: number | null;
  results: boolean[];
}

const fresh = (): State => ({ qs: newQuiz(), i: 0, picked: null, results: [] });

export function QuizGame() {
  const [s, setS] = useState<State>(fresh);
  const [best, setBest] = useState<number | null>(readBest);
  const q = s.qs[s.i];
  const right = s.results.filter(Boolean).length;
  const done = !q;

  const choose = (k: number) => {
    if (s.picked !== null) return;
    setS({ ...s, picked: k, results: [...s.results, k === q.answer] });
  };
  const next = () => {
    const n = { ...s, i: s.i + 1, picked: null };
    setS(n);
    if (n.i >= n.qs.length && (best === null || right > best)) {
      setBest(right);
      try {
        localStorage.setItem(BEST_KEY, String(right));
      } catch {
        /* private mode */
      }
    }
  };

  const title = done ? quizTitle(right, s.qs.length) : undefined;

  return (
    <div>
      <GameHead id="quiz">
        <strong>{right}</strong> / {s.qs.length}
      </GameHead>

      <ol className={styles.dots} aria-label="題目進度">
        {s.qs.map((_, k) => {
          const r = s.results[k];
          const cls = r === true ? styles.dotOk : r === false ? styles.dotBad : k === s.i ? styles.dotNow : '';
          return <li key={k} className={`${styles.dot} ${cls}`} />;
        })}
      </ol>

      {q && (
        <section aria-live="polite" key={s.i}>
          {q.img && (
            <figure className={styles.quizPic}>
              <img src={q.img.src} alt="" />
              {q.img.tag && <figcaption>{q.img.tag}</figcaption>}
            </figure>
          )}
          {q.glyph && (
            <p className={styles.quizGlyph} aria-hidden="true">
              {q.glyph}
            </p>
          )}
          <p className={styles.question}>{q.q}</p>
          <div className={styles.options}>
            {q.options.map((text, k) => {
              const answered = s.picked !== null;
              const cls = answered && k === q.answer ? styles.optionOk : answered && k === s.picked ? styles.optionBad : '';
              return (
                <button
                  key={k}
                  type="button"
                  className={`${styles.option} ${cls}`}
                  disabled={answered && cls === ''}
                  onClick={() => choose(k)}
                >
                  {answered && k === q.answer ? '✓ ' : answered && k === s.picked ? '✗ ' : ''}
                  {text}
                </button>
              );
            })}
          </div>
          {s.picked !== null && (
            <>
              <p className={styles.note}>
                {s.picked === q.answer ? '👍 ' : '💡 '}
                {q.why}
              </p>
              <div className={styles.row}>
                {q.link && (
                  <OutLink to={q.link.to} className={styles.chip}>
                    {q.link.label}
                  </OutLink>
                )}
                <span style={{ flex: 1 }} />
                <button type="button" className={pages.primary} onClick={next}>
                  {s.i + 1 >= s.qs.length ? '看結業稱號' : '下一題 ▶'}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {title && (
        <div className={styles.result} aria-live="polite">
          <p className={styles.big}>{title.icon}</p>
          <p className={styles.quizTitle}>{title.name}</p>
          <p>{title.line}</p>
          <p className={pages.small}>
            答對 {right} / {s.qs.length} 題{best !== null && ` · 最佳 ${best}`}
          </p>
          <div className={styles.row} style={{ justifyContent: 'center' }}>
            <button type="button" className={pages.primary} onClick={() => setS(fresh())}>
              再考一次
            </button>
          </div>
        </div>
      )}

      <details className={styles.rules}>
        <summary>怎麼玩</summary>
        <ul>
          <li>每局 {s.qs.length} 題，從神祇、館藏、美食、景點、象形文字和小故事裡隨機出題，每次都不一樣。</li>
          <li>答完看解說，點連結可以回去複習。</li>
          <li>最後依答對題數拿到結業稱號。</li>
        </ul>
      </details>
    </div>
  );
}
