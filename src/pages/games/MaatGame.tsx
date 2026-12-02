import { useMemo, useState, type ReactNode } from 'react';
import { OutLink } from '../../app/OutLink';
import { MAX_WRONG, answer, newRound, next, status, tilt, type MaatState } from '../../games/maat';
import { shuffle } from '../../games/memory';
import { maatQuestions } from '../maatData';
import { resolveDayLink } from '../dayLinks';
import pages from '../Pages.module.css';
import { GameHead } from './GameHead';
import styles from './Games.module.css';

const CX = 180;
const CY = 58;
const ARM = 120;

/** The scale of Ma'at: heart on the left, feather on the right (示意). */
function Scale({ wrong, eaten }: { wrong: number; eaten: boolean }) {
  const a = (tilt(wrong) * Math.PI) / 180;
  const left = { x: CX - ARM * Math.cos(a), y: CY + ARM * Math.sin(a) };
  const right = { x: CX + ARM * Math.cos(a), y: CY - ARM * Math.sin(a) };
  const heart = 1 + Math.min(wrong, MAX_WRONG) * 0.18;
  const pan = (p: { x: number; y: number }, content: ReactNode, label: string) => (
    <g className={styles.beam} style={{ transform: `translate(${p.x}px, ${p.y}px)` }} aria-label={label}>
      <line x1={0} y1={0} x2={-30} y2={50} stroke="#8c6420" strokeWidth={1.5} />
      <line x1={0} y1={0} x2={30} y2={50} stroke="#8c6420" strokeWidth={1.5} />
      <path d="M -38 50 Q 0 72 38 50 Z" fill="#d2a24c" stroke="#8c6420" strokeWidth={2} />
      {content}
    </g>
  );
  return (
    <svg className={styles.scale} viewBox="0 0 360 200" role="img" aria-label={`天秤：心臟${wrong ? `重了 ${wrong} 分` : '和羽毛一樣輕'}`}>
      <rect x={CX - 6} y={CY} width={12} height={120} rx={3} fill="#8c6420" />
      <rect x={CX - 40} y={178} width={80} height={12} rx={4} fill="#8c6420" />
      <g className={styles.beam} style={{ transform: `rotate(${-tilt(wrong)}deg)`, transformOrigin: `${CX}px ${CY}px` }}>
        <line x1={CX - ARM} y1={CY} x2={CX + ARM} y2={CY} stroke="#b88b43" strokeWidth={8} strokeLinecap="round" />
      </g>
      <circle cx={CX} cy={CY} r={9} fill="#244c79" />
      {pan(
        left,
        eaten ? null : (
          <text y={50} textAnchor="middle" fontSize={26 * heart}>
            ❤️
          </text>
        ),
        '心臟',
      )}
      {pan(
        right,
        <text y={48} textAnchor="middle" fontSize={28}>
          🪶
        </text>,
        '瑪亞特的羽毛',
      )}
      {eaten && (
        <text x={CX - 95} y={190} textAnchor="middle" fontSize={54}>
          🐊
        </text>
      )}
    </svg>
  );
}

export function MaatGame() {
  const [s, setS] = useState<MaatState>(() => newRound(maatQuestions.length));
  const st = status(s);
  const q = st === 'playing' ? maatQuestions[s.order[s.i]] : undefined;
  // Shuffle the options once per question; keep the original index to check the answer.
  const opts = useMemo(() => (q ? shuffle(q.options.map((text, k) => ({ text, k }))) : []), [q]);
  const link = q?.link && resolveDayLink(q.link);

  return (
    <div>
      <GameHead id="maat">
        <strong>{s.right}</strong> / {s.order.length}
      </GameHead>

      <Scale wrong={s.wrong} eaten={st === 'eaten'} />

      <ol className={styles.dots} aria-label="題目進度">
        {s.order.map((_, k) => {
          const r = s.results[k];
          const cls = r === true ? styles.dotOk : r === false ? styles.dotBad : k === s.i && st === 'playing' ? styles.dotNow : '';
          return <li key={k} className={`${styles.dot} ${cls}`} />;
        })}
      </ol>

      {q && (
        <section aria-live="polite">
          <p className={styles.question}>{q.q}</p>
          <div className={styles.options}>
            {opts.map((o) => {
              const done = s.picked !== null;
              const cls = done && o.k === q.answer ? styles.optionOk : done && o.k === s.picked ? styles.optionBad : '';
              return (
                <button
                  key={o.k}
                  type="button"
                  className={`${styles.option} ${cls}`}
                  disabled={done && cls === ''}
                  onClick={() => setS(answer(s, o.k, q.answer))}
                >
                  {done && o.k === q.answer ? '✓ ' : done && o.k === s.picked ? '✗ ' : ''}
                  {o.text}
                </button>
              );
            })}
          </div>
          {s.picked !== null && (
            <>
              <p className={styles.note}>
                {s.picked === q.answer ? '🪶 心還是很輕。' : '❤️ 心變重了！'}
                {q.why}
              </p>
              <div className={styles.row}>
                {link && (
                  <OutLink to={link.to} className={styles.chip}>
                    {link.label}
                  </OutLink>
                )}
                <span style={{ flex: 1 }} />
                <button type="button" className={pages.primary} onClick={() => setS(next(s))}>
                  {s.wrong >= MAX_WRONG || s.i + 1 >= s.order.length ? '看審判結果' : '下一題 ▶'}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {st !== 'playing' && (
        <div className={styles.result} aria-live="polite">
          {st === 'passed' ? (
            <>
              <p className={styles.big}>🌾</p>
              <p>
                <strong>通過審判！</strong>心比羽毛輕，前往蘆葦之野。
              </p>
              <p className={pages.small}>
                答對 {s.right} / {s.order.length} 題
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>心太重了……</strong>阿米特把它吃掉了。
              </p>
              <p className={pages.small}>答錯 {MAX_WRONG} 題就會被吃掉</p>
            </>
          )}
          <div className={styles.row} style={{ justifyContent: 'center' }}>
            <button type="button" className={pages.primary} onClick={() => setS(newRound(maatQuestions.length))}>
              再來一次
            </button>
          </div>
        </div>
      )}

      <details className={styles.rules}>
        <summary>怎麼玩</summary>
        <ul>
          <li>
            古埃及人相信，死後心臟要放上天秤，和真理女神瑪亞特的羽毛比重。一生正直，心就和羽毛一樣輕。
          </li>
          <li>每局 {s.order.length} 題。答錯一題，心就重一點。</li>
          <li>答錯 {MAX_WRONG} 題，天秤倒向心臟，怪獸阿米特（鱷魚頭、獅子身、河馬後腿）就會把心吃掉。</li>
          <li>
            想看真正的審判場景：
            <OutLink to="/place/valley-of-the-kings/weighing-heart">🔍 亡靈審判</OutLink>
          </li>
          <li>天秤與阿米特為示意圖。</li>
        </ul>
      </details>
    </div>
  );
}
