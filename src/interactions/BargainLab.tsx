import { useMemo, useState } from 'react';
import { markActivityDone } from '../progress/store';
import { goods, scene, START, type Good } from '../games/bargain';
import lab from './Lab.module.css';
import styles from './Hotspot.module.css';

const GRADE = ['沒買成', '多付了', '還不錯', '高手！'];

/** Khan el-Khalili haggling: pick something to buy, then pick what to say and see how it ends. */
export function BargainLab({ activityId }: { activityId: string }) {
  const [good, setGood] = useState<Good | null>(null);
  return good ? (
    <Haggle key={good.id} good={good} activityId={activityId} onPick={() => setGood(null)} />
  ) : (
    <div className={lab.lab}>
      <p className={lab.question}>在市集想買什麼？</p>
      <div className={styles.cards}>
        {goods.map((g) => (
          <button key={g.id} type="button" className={styles.evidence} onClick={() => setGood(g)}>
            {g.icon} {g.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Haggle({ good, activityId, onPick }: { good: Good; activityId: string; onPick: () => void }) {
  const nodes = useMemo(() => scene(good), [good]);
  const [id, setId] = useState(START);
  const [log, setLog] = useState<string[]>([]);
  const n = nodes[id];
  const go = (label: string, next: string) => {
    setLog((l) => [...l, label]);
    setId(next);
    if (!nodes[next].choices?.length) markActivityDone(activityId);
  };
  const end = !n.choices?.length;
  return (
    <div className={lab.lab}>
      <p className={lab.question}>
        {good.icon} {good.name}，要怎麼談價？
      </p>
      <div className={styles.card} aria-live="polite">
        {log.length > 0 && <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 6 }}>你：{log[log.length - 1]}</p>}
        <p>🧔 {n.say}</p>
        {n.ask && !end && (
          <p style={{ marginTop: 6 }}>
            目前開價：<b>${n.ask}</b>
          </p>
        )}
      </div>
      {!end && (
        <div className={styles.cards}>
          {n.choices!.map((c) => (
            <button key={c.next + c.label} type="button" className={styles.evidence} onClick={() => go(c.label, c.next)}>
              {c.label}
            </button>
          ))}
        </div>
      )}
      {end && (
        <>
          <div className={lab.result}>
            <div>
              <strong>{GRADE[n.grade ?? 0]}</strong>
              <span>結果</span>
            </div>
            <div>
              <strong>
                ${good.fair[0]}–{good.fair[1]}
              </strong>
              <span>大約行情{good.estimate ? '（粗估）' : ''}</span>
            </div>
          </div>
          <div className={lab.explain}>
            <p>{n.lesson}</p>
            <p>💡 {good.tip}</p>
            <p>議價小抄：先逛再買、準備小鈔、微笑說「La, shukran（不用，謝謝）」。談好價錢就要買，反悔很失禮。</p>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>
              行情參考 2026 年開羅市集購物指南，以 1 美元約 50 埃及鎊換算，實際付款多半用埃及鎊。
            </p>
          </div>
          <div className={lab.actions}>
            <button
              type="button"
              onClick={() => {
                setId(START);
                setLog([]);
              }}
            >
              再試一次
            </button>
            <button type="button" className={lab.primary} onClick={onPick}>
              換一樣
            </button>
          </div>
        </>
      )}
    </div>
  );
}
