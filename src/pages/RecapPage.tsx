import { useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { assetUrl, placeById } from '../data/content';
import type { Place } from '../data/schema';
import { photoUrl, resetRecap, setRecap, shrinkPhoto, useRecap } from '../progress/recap';
import { useProgress } from '../progress/store';
import { MEMORY_MAX, placeKey, recapStops, routePlaces, statsFor, stopKm, stopPlaces, totalKm, type RecapStats } from './recapData';
import { RecapMap } from './RecapMap';
import styles from './RecapPage.module.css';
import pages from './Pages.module.css';

const kmText = (n: number) => `直線約 ${n >= 100 ? Math.round(n / 10) * 10 : Math.max(1, Math.round(n))} 公里`;

export function RecapPage() {
  const { stopId, placeId } = useParams();
  const navigate = useNavigate();
  const stopIdx = recapStops.findIndex((s) => s.id === stopId);
  const place = stopIdx >= 0 && placeId && recapStops[stopIdx].placeIds.includes(placeId) ? placeById.get(placeId) : undefined;
  const to = (path: string) => navigate(`/recap${path}`, { replace: true });
  const goStop = (i: number) => to(`/${recapStops[(i + recapStops.length) % recapStops.length].id}`);
  const goPlace = (i: number) => {
    const r = routePlaces[(i + routePlaces.length) % routePlaces.length];
    to(`/${r.stop.id}/${r.place.id}`);
  };

  return (
    <div className={styles.page}>
      <RecapMap
        stopIdx={stopIdx}
        placeId={place?.id}
        onStop={goStop}
        onPlace={(id) => to(`/${recapStops[stopIdx].id}/${id}`)}
        onAll={() => to('')}
      />
      {stopIdx < 0 ? (
        <Overview onStop={goStop} />
      ) : place ? (
        <PlaceCard
          key={place.id}
          place={place}
          stopIdx={stopIdx}
          onBack={() => goStop(stopIdx)}
          onMove={(d) => goPlace(routePlaces.findIndex((r) => r.place.id === place.id) + d)}
        />
      ) : (
        <StopCard key={stopIdx} idx={stopIdx} onMove={(d) => goStop(stopIdx + d)} onPlace={(id) => to(`/${recapStops[stopIdx].id}/${id}`)} />
      )}
    </div>
  );
}

function Overview({ onStop }: { onStop: (i: number) => void }) {
  const recap = useRecap();
  const progress = useProgress();
  const all = routePlaces.map((r) => r.place);
  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <h2>全程</h2>
      </div>
      <div className={styles.chips}>
        <span>🗺️ {recapStops.length} 站</span>
        <span>📍 {all.length} 個景點</span>
        <span>🛣️ {kmText(totalKm())}</span>
      </div>
      <Stats s={statsFor(all, progress)} />
      <ol className={styles.stops}>
        {recapStops.map((s, i) => {
          const mine = recap[s.id];
          return (
            <li key={s.id}>
              <button type="button" onClick={() => onStop(i)}>
                <img src={photoUrl(mine?.photo) ?? assetUrl(s.assetId)} alt="" />
                <span className={styles.num}>{i + 1}</span>
                <span className={styles.stopText}>
                  <strong>{s.name}</strong>
                  <em>{mine?.text ?? s.memory}</em>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </article>
  );
}

function StopCard({ idx, onMove, onPlace }: { idx: number; onMove: (d: number) => void; onPlace: (id: string) => void }) {
  const stop = recapStops[idx];
  const recap = useRecap();
  const progress = useProgress();
  const mine = recap[stop.id];
  const ps = stopPlaces(stop);
  return (
    <article className={styles.card}>
      <Photo src={photoUrl(mine?.photo) ?? assetUrl(stop.assetId)} alt={stop.name} onMove={onMove} what="站" />
      <Memory id={stop.id} title={stop.name} badge={<span className={styles.num}>{idx + 1}</span>} fallback={stop.memory} />
      <div className={styles.chips}>
        <span>📍 {ps.length} 個景點</span>
        {idx > 0 && <span>🛣️ {kmText(stopKm(idx))}</span>}
      </div>
      <Stats s={statsFor(ps, progress)} />
      <div className={styles.strip}>
        {ps.map((p) => {
          const own = recap[placeKey(p.id)];
          return (
            <button key={p.id} type="button" onClick={() => onPlace(p.id)}>
              <img src={photoUrl(own?.photo) ?? assetUrl(p.heroAssetId)} alt="" />
              <span>
                {progress.visited[p.id] ? '✓ ' : ''}
                {p.shortName ?? p.nameZh}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

function PlaceCard({ place, stopIdx, onBack, onMove }: { place: Place; stopIdx: number; onBack: () => void; onMove: (d: number) => void }) {
  const recap = useRecap();
  const progress = useProgress();
  const stop = recapStops[stopIdx];
  const own = recap[placeKey(place.id)];
  const found = place.findItems.filter((f) => progress.found[f.id]);
  return (
    <article className={styles.card}>
      <Photo src={photoUrl(own?.photo) ?? assetUrl(place.heroAssetId)} alt={place.nameZh} onMove={onMove} what="景點" />
      <button type="button" className={styles.crumb} onClick={onBack}>
        ‹ {stopIdx + 1} {stop.name}
      </button>
      <Memory id={placeKey(place.id)} title={place.nameZh} />
      <div className={styles.chips}>
        {progress.visited[place.id] && <span>✓ 到訪</span>}
        {place.findItems.length > 0 && (
          <span>
            🔍 找到 {found.length}/{place.findItems.length}
          </span>
        )}
      </div>
      {found.length > 0 && (
        <ul className={styles.found}>
          {found.map((f) => (
            <li key={f.id}>✓ {f.text}</li>
          ))}
        </ul>
      )}
      <Link to={`/place/${place.id}`} className={styles.more}>
        看景點 ›
      </Link>
    </article>
  );
}

function Stats({ s }: { s: RecapStats }) {
  const items = [
    s.visited > 0 && `✓ 到訪 ${s.visited}/${s.places}`,
    s.found > 0 && `🔍 找到 ${s.found}/${s.findTotal}`,
    s.activities > 0 && `🧩 互動 ${s.activities}`,
    s.deities > 0 && `☥ 神祇 ${s.deities}`,
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <div className={`${styles.chips} ${styles.stats}`}>
      {items.map((t) => (
        <span key={t as string}>{t}</span>
      ))}
    </div>
  );
}

function Photo({ src, alt, onMove, what }: { src?: string; alt: string; onMove: (d: number) => void; what: string }) {
  return (
    <div className={styles.photoWrap}>
      {src && <img key={src} src={src} alt={alt} className={styles.photo} />}
      <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => onMove(-1)} aria-label={`上一${what}`}>
        ‹
      </button>
      <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => onMove(1)} aria-label={`下一${what}`}>
        ›
      </button>
    </div>
  );
}

/** The one-line memory with its ✏️ editor (text + own photo, stored on this device). */
function Memory({ id, title, badge, fallback }: { id: string; title: string; badge?: ReactNode; fallback?: string }) {
  const mine = useRecap()[id];
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const memory = mine?.text ?? fallback;
  return (
    <>
      <div className={styles.head}>
        {badge}
        <h2>{title}</h2>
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
            placeholder="寫一句回憶"
            aria-label="一句回憶"
            onChange={(e) => setRecap(id, { text: e.target.value.trim() || undefined })}
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) setRecap(id, { photo: await shrinkPhoto(f) });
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
                  resetRecap(id);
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
      ) : memory ? (
        <p className={styles.memory}>「{memory}」</p>
      ) : (
        <button type="button" className={styles.blank} onClick={() => setEditing(true)}>
          ✏️ 寫一句回憶
        </button>
      )}
    </>
  );
}
