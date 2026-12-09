import { useState, type ReactNode } from 'react';
import { assetUrl, deityById } from '../data/content';
import type { Actor, Panel } from '../pages/mythData';
import c from './Comic.module.css';

function Cast({ a }: { a: Actor }) {
  if (typeof a !== 'string')
    return (
      <div className={c.who}>
        <span className={c.emo} aria-hidden="true">
          {a.e}
        </span>
        <span>{a.n}</span>
      </div>
    );
  const d = deityById.get(a)!;
  return (
    <div className={c.who}>
      <img src={assetUrl(d.assetId)} alt={`${d.nameZh}的圖像`} />
      <span>{d.nameZh}</span>
    </div>
  );
}

/** A tap-through comic: one panel at a time, then the finish button. */
export function ComicStrip({
  panels,
  finishLabel,
  onFinish,
  finished,
}: {
  panels: Panel[];
  finishLabel: ReactNode;
  onFinish: () => void;
  finished: boolean;
}) {
  const [i, setI] = useState(0);
  const panel = panels[i];
  const last = i === panels.length - 1;
  return (
    <>
      <figure className={c.panel} aria-live="polite">
        <div className={c.cast}>
          {panel.cast.map((a, k) => (
            <Cast key={k} a={a} />
          ))}
          {panel.glyph && (
            <div className={c.glyph} aria-hidden="true">
              {panel.glyph}
            </div>
          )}
        </div>
        {panel.say && <p className={c.say}>「{panel.say}」</p>}
        <figcaption>{panel.caption}</figcaption>
      </figure>

      <div className={c.nav}>
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>
          ← 上一格
        </button>
        <span className={c.dots} aria-label={`第 ${i + 1} 格，共 ${panels.length} 格`}>
          {panels.map((_, k) => (
            <span key={k} className={k === i ? c.dotOn : c.dot} />
          ))}
        </span>
        {!last ? (
          <button type="button" className={c.next} onClick={() => setI(i + 1)}>
            下一格 →
          </button>
        ) : (
          <button type="button" className={c.next} disabled={finished} onClick={onFinish}>
            {finishLabel}
          </button>
        )}
      </div>
    </>
  );
}
