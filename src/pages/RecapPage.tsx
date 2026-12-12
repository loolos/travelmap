import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import geo from '../map/egypt-geo.json';
import { line, nileMain, nileRosetta, nileDamietta, lakeNasser, ring } from '../map/water';
import { assetUrl } from '../data/content';
import { photoUrl, resetRecap, setRecap, shrinkPhoto, useRecap } from '../progress/recap';
import { MEMORY_MAX, recapStops, routeXY } from './recapData';
import styles from './RecapPage.module.css';
import pages from './Pages.module.css';

const W = 340;
const H = 380;
const extent: GeoPermissibleObjects = {
  type: 'MultiPoint',
  coordinates: [
    [27.4, 23.7],
    [34.4, 31.0],
  ],
};

export function RecapPage() {
  const { stopId } = useParams();
  const navigate = useNavigate();
  const idx = Math.max(0, recapStops.findIndex((s) => s.id === stopId));
  const stop = recapStops[idx];
  const recap = useRecap();
  const mine = recap[stop.id];
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const go = (i: number) => {
    setEditing(false);
    navigate(`/recap/${recapStops[(i + recapStops.length) % recapStops.length].id}`, { replace: true });
  };

  const map = useMemo(() => {
    const proj = geoMercator().fitExtent(
      [
        [14, 14],
        [W - 14, H - 14],
      ],
      extent,
    );
    const p = geoPath(proj);
    const { route, dots } = routeXY((ll) => proj(ll)!);
    return {
      land: geo.features.map((f) => ({ name: f.properties.name, egypt: f.properties.egypt, d: p(f as GeoPermissibleObjects) ?? '' })),
      nile: [nileMain, nileRosetta, nileDamietta].map((l) => p(line(l)) ?? ''),
      lake: p(ring(lakeNasser)) ?? '',
      route: 'M' + route.map(([rx, ry]) => `${rx.toFixed(1)},${ry.toFixed(1)}`).join('L'),
      dots,
    };
  }, []);

  const photo = photoUrl(mine?.photo) ?? assetUrl(stop.assetId);
  const memory = mine?.text ?? stop.memory;
  const [x, y] = map.dots[idx];

  return (
    <div className={styles.page}>
      <svg className={styles.map} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="旅程路線圖">
        <rect width={W} height={H} className={styles.sea} />
        {map.land.map((l) => (
          <path key={l.name} d={l.d} className={l.egypt ? styles.egypt : styles.other} />
        ))}
        <path d={map.lake} className={styles.lake} />
        {map.nile.map((d, i) => (
          <path key={i} d={d} className={styles.nile} />
        ))}
        <path d={map.route} className={styles.routeBg} />
        <path d={map.route} className={styles.route} pathLength={1} />
        {recapStops.map((s, i) => {
          const [dx, dy] = map.dots[i];
          const on = i === idx;
          return (
            <g
              key={s.id}
              transform={`translate(${dx},${dy})`}
              className={on ? `${styles.dot} ${styles.on}` : styles.dot}
              style={{ animationDelay: `${0.3 + i * 0.35}s` }}
              onClick={() => go(i)}
              role="button"
              aria-label={`${i + 1} ${s.name}`}
            >
              <circle r={22} className={styles.hit} />
              <circle r={on ? 13 : 10} />
              <text dy="0.35em">{i + 1}</text>
            </g>
          );
        })}
        <text x={x > W - 110 ? x - 18 : x + 18} y={y} dy="0.35em" textAnchor={x > W - 110 ? 'end' : 'start'} className={styles.label}>
          {stop.icon} {stop.name}
        </text>
      </svg>

      <article className={styles.card}>
        <div className={styles.photoWrap}>
          {photo && <img key={photo} src={photo} alt={stop.name} className={styles.photo} />}
          <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => go(idx - 1)} aria-label="上一站">
            ‹
          </button>
          <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => go(idx + 1)} aria-label="下一站">
            ›
          </button>
        </div>
        <div className={styles.head}>
          <span className={styles.num}>{idx + 1}</span>
          <h2>{stop.name}</h2>
          {!editing && (
            <button type="button" className={styles.edit} onClick={() => setEditing(true)} aria-label="寫下我的回憶">
              ✏️
            </button>
          )}
        </div>
        {editing ? (
          <div className={styles.form}>
            <textarea
              className={styles.text}
              defaultValue={memory}
              maxLength={MEMORY_MAX}
              rows={2}
              aria-label="一句回憶"
              onChange={(e) => setRecap(stop.id, { text: e.target.value.trim() || undefined })}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) setRecap(stop.id, { photo: await shrinkPhoto(f) });
              }}
            />
            <div className={styles.row}>
              <button type="button" className={pages.btn} onClick={() => fileRef.current?.click()}>
                📷 換照片
              </button>
              {mine && (
                <button
                  type="button"
                  className={pages.btn}
                  onClick={() => {
                    resetRecap(stop.id);
                    setEditing(false);
                  }}
                >
                  還原
                </button>
              )}
              <button type="button" className={pages.primary} onClick={() => setEditing(false)}>
                完成
              </button>
            </div>
            <p className={pages.small}>只存在這台裝置上。</p>
          </div>
        ) : (
          <p className={styles.memory}>「{memory}」</p>
        )}
        {!editing && (
          <Link to={`/place/${stop.anchorId}`} className={styles.more}>
            看景點 ›
          </Link>
        )}
      </article>
    </div>
  );
}
