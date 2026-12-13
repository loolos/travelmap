import { useMemo, useState } from 'react';
import { OutLink } from '../app/OutLink';
import { markActivityDone } from '../progress/store';
import { EVO_STEPS, evoComplete, pickEvo, startEvo } from '../games/pyramidEvo';
import { shuffled } from '../games/mummy';
import styles from './Lab.module.css';
import p from './Pyramid.module.css';
import m from './Mummy.module.css';

function Profile({ d, size = 56 }: { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 60" width={size} height={(size * 60) / 100} aria-hidden="true">
      <line x1="0" y1="58.5" x2="100" y2="58.5" stroke="#b5a88f" strokeWidth="1" />
      <path d={d} fill="#d9b779" stroke="#8a6a35" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** 金字塔演化：照年代把六種墓排好，看金字塔怎麼一步步「長」出來。 */
export function PyramidEvolution({ activityId }: { activityId: string }) {
  const deck = useMemo(() => shuffled(EVO_STEPS, 11), []);
  const [s, setS] = useState(startEvo);
  const [explained, setExplained] = useState(false);
  const done = evoComplete(s);
  const lastPlaced = s.placed.length ? EVO_STEPS[s.placed.length - 1] : undefined;
  const wrong = s.wrong && !done ? EVO_STEPS.find((x) => x.id === s.wrong) : undefined;

  return (
    <div className={styles.lab}>
      <p className={styles.question}>金字塔不是一開始就長這樣。從最早排到最晚？</p>
      <p className={styles.how}>照年代點卡片，點錯會提示。</p>

      <ol className={m.track} aria-label="已排好的墓">
        {EVO_STEPS.map((st, i) => {
          const placed = i < s.placed.length;
          return (
            <li key={st.id} className={placed ? m.placed : m.slot}>
              <span className={m.num}>{i + 1}</span>
              {placed ? (
                <>
                  <Profile d={st.shape} size={36} /> {st.label}
                </>
              ) : (
                '？'
              )}
            </li>
          );
        })}
      </ol>

      {lastPlaced && !wrong && (
        <p className={p.note}>
          ✓ <b>{lastPlaced.year}</b> {lastPlaced.text}
        </p>
      )}
      {wrong && (
        <p className={`${p.note} ${m.wrong}`} role="status">
          「{wrong.label}」還太晚，前面還有更早的。
        </p>
      )}

      {!done && (
        <div className={m.deck}>
          {deck.map((st) => (
            <button
              key={st.id}
              type="button"
              className={m.card}
              disabled={s.placed.includes(st.id)}
              onClick={() => setS((cur) => pickEvo(cur, st.id))}
            >
              <Profile d={st.shape} />
              {st.label}
            </button>
          ))}
        </div>
      )}

      {done && (
        <>
          <p className={m.score}>完成！{s.mistakes === 0 ? '一次都沒排錯 🎉' : `排錯 ${s.mistakes} 次`}</p>
          {!explained && (
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.primary}
                onClick={() => {
                  setExplained(true);
                  markActivityDone(activityId);
                }}
              >
                看完整解釋
              </button>
            </div>
          )}
        </>
      )}

      {explained && (
        <div className={styles.explain}>
          <p>
            從左塞爾的階梯金字塔到胡夫，前後只隔約一百年：先試階梯、再試光滑斜面，失敗了就改坡度。斯尼夫魯一個人就蓋了三座，最後才有兒子胡夫的
            <OutLink to="/place/giza-khufu">大金字塔</OutLink>。
          </p>
          <p>坡度越陡，石頭往外推的力量越大。彎曲金字塔中途改角度，就是工程師邊蓋邊學的痕跡。</p>
          <p>
            <span className={styles.tag}>學說</span>
            美杜姆金字塔是誰開始蓋的（胡尼或斯尼夫魯）、什麼時候塌的，學者還有不同看法；年代都是約略值。
          </p>
        </div>
      )}
    </div>
  );
}
