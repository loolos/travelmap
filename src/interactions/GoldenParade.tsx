import { useMemo, useState } from 'react';
import { OutLink } from '../app/OutLink';
import { markActivityDone } from '../progress/store';
import { PARADE, paradeDeck, paradeDone, place, startParade } from '../games/parade';
import styles from './Lab.module.css';
import p from './Pyramid.module.css';
import m from './Mummy.module.css';

/** 法老金色遊行：把七位法老照遊行順序排上金色專車。 */
export function GoldenParade({ activityId }: { activityId: string }) {
  const deck = useMemo(() => paradeDeck(), []);
  const [s, setS] = useState(startParade);
  const [explained, setExplained] = useState(false);
  const done = paradeDone(s);
  const last = s.placed.length ? PARADE[s.placed.length - 1] : undefined;
  const wrong = s.wrong && !done ? PARADE.find((x) => x.id === s.wrong) : undefined;

  return (
    <div className={styles.lab}>
      <p className={styles.question}>2021 年，22 位法老和王后坐金色專車搬家。誰該排在前面？</p>
      <p className={styles.how}>遊行照統治的先後排隊。看卡片上的線索，從最早的一位開始點。</p>

      <ol className={m.track} aria-label="遊行隊伍">
        {PARADE.map((r, i) => {
          const placed = i < s.placed.length;
          return (
            <li key={r.id} className={placed ? m.placed : m.slot}>
              <span className={m.num}>{i + 1}</span>
              {placed ? (
                <>
                  <span aria-hidden="true">🚗</span> {r.name}
                </>
              ) : (
                '？'
              )}
            </li>
          );
        })}
      </ol>

      {last && !wrong && <p className={p.note}>✓ {last.text}</p>}
      {wrong && (
        <p className={`${p.note} ${m.wrong}`} role="status">
          「{wrong.name}」還沒輪到，前面還有更早的國王。
        </p>
      )}

      {!done && (
        <div className={m.deck}>
          {deck.map((r) => (
            <button
              key={r.id}
              type="button"
              className={m.card}
              disabled={s.placed.includes(r.id)}
              onClick={() => setS((cur) => place(cur, r.id))}
            >
              <span className={m.icon} aria-hidden="true">
                {r.icon}
              </span>
              {r.name}
              <small style={{ color: 'var(--muted)' }}>{r.clue}</small>
            </button>
          ))}
        </div>
      )}

      {done && (
        <>
          <p className={m.score}>隊伍出發！{s.mistakes === 0 ? '一次都沒排錯 🎉' : `排錯 ${s.mistakes} 次`}</p>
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
                看遊行怎麼辦的
              </button>
            </div>
          )}
        </>
      )}

      {explained && (
        <div className={styles.explain}>
          <p>
            2021 年 4 月 3 日晚上，22 具木乃伊從解放廣場的<OutLink to="/place/egyptian-museum">舊埃及博物館</OutLink>
            出發，每位坐一輛古埃及風格的金色專車，一路開到福斯塔特的<OutLink to="/place/nmec">文明博物館</OutLink>，全程電視直播。
          </p>
          <p>
            木乃伊躺在充氮氣的密封箱裡，避免溫濕度變化和細菌。真正的遊行有 22 位，這裡只排了其中 7 位；隊伍裡還有圖特摩斯三世、泰伊王后、梅倫普塔等人。
          </p>
          <p>
            這些法老三千年前就搬過家：古代祭司怕盜墓，把他們偷偷集中藏起來。看<OutLink to="/myths/royal-cache">法老藏身洞</OutLink>。
          </p>
        </div>
      )}
    </div>
  );
}
