import { useState } from 'react';
import { assetById, assetUrl, kindLabel } from '../data/content';
import type { PlaceKind } from '../data/schema';
import { kindStyle } from '../map/KindMarker';
import styles from './PlacePanel.module.css';

const kindEmoji: Record<PlaceKind, string> = {
  tomb: '🔺',
  statue: '🗿',
  temple: '🏛️',
  mosque: '🕌',
  church: '⛪',
  fortress: '🏰',
  city: '🏙️',
  geology: '🪨',
  ecology: '🌌',
  water: '🌊',
  museum: '🏺',
  country: '🇪🇬',
};

/** Hero image with kind badge; falls back to a local placeholder when offline or missing.
 *  `views` adds a small 實景／復原 switch that swaps the picture in place. */
export function Hero({
  assetId,
  kind,
  small,
  views = [],
}: {
  assetId?: string;
  kind: PlaceKind;
  small?: boolean;
  views?: { assetId: string; label: string; note?: string }[];
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const [pick, setPick] = useState(0);
  const view = pick > 0 ? views[pick - 1] : undefined;
  const shownId = view?.assetId ?? assetId;
  const asset = shownId ? assetById.get(shownId) : undefined;
  const src = assetUrl(shownId);
  const switcher = !small && views.length > 0 && (
    <div className={styles.views} role="group" aria-label="切換圖片">
      {['實景', ...views.map((v) => v.label)].map((l, i) => (
        <button
          key={l + i}
          type="button"
          aria-pressed={pick === i}
          className={pick === i ? styles.viewOn : undefined}
          onClick={(e) => {
            e.stopPropagation();
            setPick(i);
          }}
        >
          {l}
        </button>
      ))}
    </div>
  );
  if (!asset || !src || failed === shownId) {
    return (
      <div className={styles.heroWrap}>
        <div
          className={small ? styles.thumb : styles.heroPh}
          style={{ background: `linear-gradient(135deg, var(--sand), ${kindStyle[kind].color}55)` }}
          role="img"
          aria-label={asset?.alt ?? '尚無圖片'}
        >
          <span aria-hidden="true">{kindEmoji[kind]}</span>
        </div>
        {switcher}
      </div>
    );
  }
  if (small) return <img className={styles.thumb} src={src} alt="" onError={() => setFailed(shownId!)} />;
  return (
    <figure className={view ? `${styles.hero} ${styles.heroAlt}` : styles.hero}>
      <img key={shownId} src={src} alt={asset.alt} onError={() => setFailed(shownId!)} />
      <figcaption className={styles.badge}>{kindLabel[asset.kind]}</figcaption>
      {view?.note && <p className={styles.viewNote}>{view.note}</p>}
      {switcher}
    </figure>
  );
}
