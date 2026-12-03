import { assetById, assetUrl } from '../data/content';

/** Photo inside an opened knowledge/tip card, with a one-line credit (author · licence · 出處). */
export function NotePhoto({ assetId, fallbackAlt }: { assetId?: string; fallbackAlt: string }) {
  const a = assetId ? assetById.get(assetId) : undefined;
  const src = assetUrl(assetId);
  if (!a || !src) return null;
  const drawn = a.kind === 'illustration' || a.kind === 'ai-illustration';
  return (
    <figure style={{ margin: '8px 0 0' }}>
      <img
        src={src}
        alt={a.alt || fallbackAlt}
        loading="lazy"
        style={{
          display: 'block',
          width: '100%',
          maxHeight: 260,
          objectFit: 'contain',
          background: 'var(--panel-2)',
          borderRadius: 10,
        }}
      />
      <figcaption style={{ fontSize: 'calc(12px * var(--fs))', color: 'var(--muted)', marginTop: 4 }}>
        {a.alt}
        {drawn ? '（示意）' : ''} · {a.credit} · {a.license}
        {a.sourceUrl && (
          <>
            {' · '}
            <a href={a.sourceUrl} target="_blank" rel="noreferrer">
              出處
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
