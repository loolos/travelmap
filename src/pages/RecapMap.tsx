import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import geo from '../map/egypt-geo.json';
import { lakeNasser, line, nileDamietta, nileMain, nileRosetta, ring } from '../map/water';
import { placeById } from '../data/content';
import { lonLat, recapStops, routePlaces, stopPlaces } from './recapData';
import styles from './RecapPage.module.css';

export const W = 340;
export const H = 380;
const PAD = 46;
const MAX_K = 60;
const extent: GeoPermissibleObjects = {
  type: 'MultiPoint',
  coordinates: [
    [27.4, 23.7],
    [34.4, 31.0],
  ],
};

interface View {
  k: number;
  x: number;
  y: number;
}
const ID: View = { k: 1, x: 0, y: 0 };

interface Props {
  /** Index of the stop zoomed into, or -1 for the whole trip. */
  stopIdx: number;
  placeId?: string;
  onStop: (i: number) => void;
  onPlace: (id: string) => void;
  onAll: () => void;
}

const label = (id: string) => {
  const p = placeById.get(id)!;
  return p.shortName ?? p.nameZh.replace(/（.*）/, '');
};
const textW = (s: string) => [...s].length * 12 + 4;

export function RecapMap({ stopIdx, placeId, onStop, onPlace, onAll }: Props) {
  const base = useMemo(() => {
    const proj = geoMercator().fitExtent(
      [
        [14, 14],
        [W - 14, H - 14],
      ],
      extent,
    );
    const p = geoPath(proj);
    const xy = (id: string) => proj(lonLat(placeById.get(id)!))!;
    return {
      xy,
      land: geo.features.map((f) => ({ name: f.properties.name, egypt: f.properties.egypt, d: p(f as GeoPermissibleObjects) ?? '' })),
      nile: [nileMain, nileRosetta, nileDamietta].map((l) => p(line(l)) ?? ''),
      lake: p(ring(lakeNasser)) ?? '',
      route: 'M' + routePlaces.map(({ place }) => xy(place.id).map((v) => v.toFixed(2)).join(',')).join('L'),
    };
  }, []);

  // Target view: the whole trip, or fitted to the stop's places.
  const target = useMemo<View>(() => {
    if (stopIdx < 0) return ID;
    const pts = stopPlaces(recapStops[stopIdx]).map((p) => base.xy(p.id));
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.max(1, Math.min(MAX_K, (W - 2 * PAD) / Math.max(x1 - x0, 1e-3), (H - 2 * PAD) / Math.max(y1 - y0, 1e-3)));
    return { k, x: W / 2 - ((x0 + x1) / 2) * k, y: H / 2 - ((y0 + y1) / 2) * k };
  }, [stopIdx, base]);

  // Tween in log-scale so deep zooms feel even.
  const [view, setView] = useState<View>(target);
  const viewRef = useRef(view);
  useEffect(() => {
    const from = viewRef.current;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - t0) / 700);
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const k = Math.exp(Math.log(from.k) + (Math.log(target.k) - Math.log(from.k)) * e);
      // Interpolate the screen centre in world coords so the zoom doesn't swing sideways.
      const cx0 = (W / 2 - from.x) / from.k;
      const cy0 = (H / 2 - from.y) / from.k;
      const cx1 = (W / 2 - target.x) / target.k;
      const cy1 = (H / 2 - target.y) / target.k;
      const cx = cx0 + (cx1 - cx0) * e;
      const cy = cy0 + (cy1 - cy0) * e;
      const v = { k, x: W / 2 - cx * k, y: H / 2 - cy * k };
      viewRef.current = v;
      setView(v);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const scr = (id: string, nudge?: [number, number]): [number, number] => {
    const [bx, by] = base.xy(id);
    const n = view.k < 2 && nudge ? nudge : [0, 0];
    return [bx * view.k + view.x + n[0], by * view.k + view.y + n[1]];
  };
  const zoomed = stopIdx >= 0;
  const stop = zoomed ? recapStops[stopIdx] : undefined;

  // Place labels inside the zoomed stop: selected first, then the rest where they don't collide.
  const labels: { id: string; x: number; y: number; end: boolean }[] = [];
  if (stop) {
    const ids = placeId ? [placeId, ...stop.placeIds.filter((i) => i !== placeId)] : stop.placeIds;
    for (const id of ids) {
      const [x, y] = scr(id);
      const end = x > W - 90;
      const w = textW(label(id));
      const x0 = end ? x - 10 - w : x + 10;
      const hit = labels.some((l) => {
        const lw = textW(label(l.id));
        const lx0 = l.end ? l.x - 10 - lw : l.x + 10;
        return Math.abs(l.y - y) < 16 && x0 < lx0 + lw && lx0 < x0 + w;
      });
      if (!hit || id === placeId) labels.push({ id, x, y, end });
    }
  }

  const t = `translate(${view.x},${view.y}) scale(${view.k})`;
  return (
    <div className={styles.mapWrap}>
      <svg className={styles.map} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="旅程路線圖">
        <rect width={W} height={H} className={styles.sea} />
        <g transform={t} style={{ '--k': view.k } as React.CSSProperties}>
          {base.land.map((l) => (
            <path key={l.name} d={l.d} className={l.egypt ? styles.egypt : styles.other} />
          ))}
          <path d={base.lake} className={styles.lake} />
          {base.nile.map((d, i) => (
            <path key={i} d={d} className={styles.nile} />
          ))}
          <path d={base.route} className={styles.routeBg} />
          <path d={base.route} className={styles.route} pathLength={1} />
        </g>
        {recapStops.map((s, i) => {
          if (i === stopIdx) return null;
          const [dx, dy] = scr(s.anchorId, s.nudge);
          if (dx < -20 || dx > W + 20 || dy < -20 || dy > H + 20) return null;
          return (
            <g
              key={s.id}
              transform={`translate(${dx},${dy})`}
              className={styles.dot}
              style={{ animationDelay: `${0.3 + i * 0.35}s` }}
              onClick={() => onStop(i)}
              role="button"
              aria-label={`${i + 1} ${s.name}`}
            >
              <circle r={22} className={styles.hit} />
              <circle r={10} />
              <text dy="0.35em">{i + 1}</text>
            </g>
          );
        })}
        {stop?.placeIds.map((id) => {
          const [x, y] = scr(id);
          const on = id === placeId;
          return (
            <g key={id} transform={`translate(${x},${y})`} className={on ? `${styles.pdot} ${styles.on}` : styles.pdot} onClick={() => onPlace(id)} role="button" aria-label={label(id)}>
              <circle r={18} className={styles.hit} />
              <circle r={on ? 8 : 6} />
            </g>
          );
        })}
        {labels.map((l) => (
          <text
            key={l.id}
            x={l.end ? l.x - 10 : l.x + 10}
            y={l.y}
            dy="0.35em"
            textAnchor={l.end ? 'end' : 'start'}
            className={l.id === placeId ? `${styles.plabel} ${styles.on}` : styles.plabel}
            onClick={() => onPlace(l.id)}
          >
            {label(l.id)}
          </text>
        ))}
      </svg>
      {zoomed && (
        <button type="button" className={styles.all} onClick={onAll}>
          ‹ 全程
        </button>
      )}
    </div>
  );
}
