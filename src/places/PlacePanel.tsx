import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { noteCollections, type Place } from '../data/schema';
import { activityById, artifacts, assetById, eras, noteById, sourceById } from '../data/content';
import { eraForYear } from '../data/eras';
import { foundCount, isLit, markOpened, toggleVisited, useProgress } from '../progress/store';
import { Hero } from './Img';
import { InlineText } from './InlineText';
import { PriceLine } from './Price';
import { NotePhoto } from './NotePhoto';
import { FindList } from './FindList';
import { Aspects } from './Aspects';
import { Highlights } from './Highlights';
import { resolveDayLink } from '../pages/dayLinks';
import { mythPath, mythsForPlace } from '../pages/mythData';
import styles from './PlacePanel.module.css';

type Tab = 'facts' | 'find' | 'notes';

interface Props {
  place: Place;
  wide: boolean;
  state: 'peek' | 'full';
  onExpand: () => void;
  onCollapse: () => void;
  onClose: () => void;
}

export function PlacePanel({ place, wide, state, onExpand, onCollapse, onClose }: Props) {
  const progress = useProgress();
  const [tab, setTab] = useState<Tab | null>(null);
  const placeMyths = mythsForPlace(place.id);
  // Objects dug up here but shown in a museum: link back to them (the collection links here).
  const foundHere = artifacts.filter(
    (a) => a.foundPlaceId === place.id && !place.links.some((l) => l.kind === 'artifact' && l.id === a.id),
  );

  useEffect(() => markOpened(place.id), [place.id]);

  if (state === 'peek' && !wide) {
    return (
      <aside className={styles.peek} aria-label={place.nameZh}>
        <button type="button" className={styles.peekMain} onClick={onExpand} aria-label={`展開 ${place.nameZh}`}>
          <Hero assetId={place.heroAssetId} kind={place.kind} small />
          <span className={styles.peekText}>
            <strong>{place.nameZh}</strong>
            <span>{place.question}</span>
          </span>
          <span className={styles.chev} aria-hidden="true">
            ⌃
          </span>
        </button>
        <button type="button" className={styles.x} onClick={onClose} aria-label="關閉">
          ✕
        </button>
      </aside>
    );
  }

  const lit = isLit(place, progress);
  const n = foundCount(place, progress);
  const visited = !!progress.visited[place.id];
  const ready = place.status === 'ready';
  const acts = place.activityIds.map((id) => activityById.get(id)!).filter(Boolean);
  const hero = place.heroAssetId ? assetById.get(place.heroAssetId) : undefined;
  const builtEra = place.builtYear !== undefined ? eraForYear(eras, place.builtYear) : undefined;
  const pick = (t: Tab) => setTab((cur) => (cur === t ? null : t));

  return (
    <aside className={wide ? styles.side : styles.full} aria-label={place.nameZh}>
      <div className={styles.toolbar}>
        <button type="button" onClick={onClose} className={styles.back}>
          ← 地圖
        </button>
        <span className={styles.region} aria-hidden="true" />
        <button
          type="button"
          className={visited ? styles.visitedOn : styles.visited}
          aria-pressed={visited}
          onClick={() => toggleVisited(place.id)}
        >
          {visited ? '✓ 已到訪' : '到訪'}
        </button>
        {!wide && (
          <button type="button" className={styles.x} onClick={onCollapse} aria-label="收合">
            ⌄
          </button>
        )}
      </div>
      <div className={styles.scroll}>
        <Hero key={place.id} assetId={place.heroAssetId} kind={place.kind} views={place.altViews} />
        <div className={styles.titles}>
          <h1>
            {place.nameZh}
            {lit && (
              <span className={styles.litBadge} title="找找看全部完成，地圖已點亮">
                ✨
              </span>
            )}
          </h1>
          <p className="en" lang="en">
            {place.nameEn}
          </p>
        </div>
        {ready ? (
          <button
            type="button"
            className={`${styles.question} ${styles.questionBtn}`}
            aria-expanded={tab === 'facts'}
            onClick={() => pick('facts')}
          >
            {place.question}
            <span className={styles.qChev} aria-hidden="true">
              {tab === 'facts' ? '▴' : '▾'}
            </span>
          </button>
        ) : (
          <p className={styles.question}>{place.question}</p>
        )}

        {ready ? (
          <>
            <div className={styles.tabs} role="tablist">
              <TabBtn active={tab === 'facts'} onClick={() => pick('facts')} icon="🔍" label="重點" />
              {place.findItems.length > 0 && (
                <TabBtn active={tab === 'find'} onClick={() => pick('find')} icon="👀" label="找找看" badge={`${n}/${place.findItems.length}`} />
              )}
              <TabBtn active={tab === 'notes'} onClick={() => pick('notes')} icon="🧳" label="手記" />
              {place.kind === 'country' && (
                <>
                  <Link to="/timeline" className={styles.tab}>
                    <span aria-hidden="true">📜</span> 時間線
                  </Link>
                  <Link to="/knowledge/customs" className={styles.tab}>
                    <span aria-hidden="true">🫖</span> 風土人情
                  </Link>
                </>
              )}
              {artifacts.some((a) => a.placeId === place.id) && (
                <Link to={`/collection?m=${place.id}`} className={styles.tab}>
                  <span aria-hidden="true">🏛️</span> 館藏
                </Link>
              )}
              {acts.map((a) => (
                <Link key={a.id} to={`/place/${place.id}/${a.id}`} className={styles.tab}>
                  <span aria-hidden="true">{a.icon}</span> {a.label}
                </Link>
              ))}
            </div>

            {tab === 'facts' && (
              <section className={styles.detail} role="tabpanel" aria-label="重點">
                {place.era && <p className={styles.era}>{place.era}</p>}
                {builtEra && (
                  <Link to={`/timeline/${builtEra.id}`} className={styles.eraLink}>
                    📜 當時是<strong>{builtEra.nameZh}</strong>
                    <span>看王朝與疆域 →</span>
                  </Link>
                )}
                {place.intro && <p>{place.intro}</p>}
                <ol className={styles.facts}>
                  {place.facts.map((f, i) => (
                    <li key={i}>
                      <InlineText text={f} />
                    </li>
                  ))}
                </ol>
                <Highlights key={`hl-${place.id}`} items={place.highlights} />
                <Aspects key={place.id} items={place.aspects} />
                {(place.links.length > 0 || placeMyths.length > 0 || foundHere.length > 0) && (
                  <div className={styles.related}>
                    <h2>相關</h2>
                    <p>
                      {placeMyths.map((m) => (
                        <Link key={`myth:${m.id}`} to={mythPath(m, place.id)} className={styles.relChip}>
                          📖 {m.title}
                        </Link>
                      ))}
                      {foundHere.map((a) => (
                        <Link key={`found:${a.id}`} to={`/collection/${a.id}`} className={styles.relChip}>
                          🏛️ {a.nameZh}
                        </Link>
                      ))}
                      {place.links.map((l) => {
                        const r = resolveDayLink(l);
                        return (
                          r && (
                            <Link key={`${l.kind}:${l.id}`} to={r.to} className={styles.relChip}>
                              {r.label}
                            </Link>
                          )
                        );
                      })}
                    </p>
                  </div>
                )}
                {place.readIds.length > 0 && (
                  <div className={styles.reads}>
                    <h2>延伸知識</h2>
                    {place.readIds.map((id) => {
                      const note = noteById.get(id);
                      return (
                        note && (
                          <details key={id} className={styles.note}>
                            <summary>
                              <span aria-hidden="true">{note.icon}</span> {note.title}
                            </summary>
                            <NotePhoto assetId={note.assetId} fallbackAlt={note.title} />
                            <p>{note.body}</p>
                            <MoreLink regionId={note.regionId} />
                          </details>
                        )
                      );
                    })}
                  </div>
                )}
                {place.sourceIds.length > 0 && (
                  <details className={styles.sources}>
                    <summary>來源</summary>
                    <ul>
                      {[hero, ...place.altViews.map((v) => assetById.get(v.assetId))].map(
                        (a) =>
                          a && (
                            <li key={a.id}>
                              圖片：{a.credit} · {a.license}
                              {a.sourceUrl && (
                                <>
                                  {' '}
                                  <a href={a.sourceUrl} target="_blank" rel="noreferrer">
                                    出處
                                  </a>
                                </>
                              )}
                            </li>
                          ),
                      )}
                      {place.sourceIds.map((s) => {
                        const src = sourceById.get(s);
                        return (
                          src && (
                            <li key={s}>
                              <a href={src.url} target="_blank" rel="noreferrer">
                                {src.title}
                              </a>
                            </li>
                          )
                        );
                      })}
                    </ul>
                  </details>
                )}
              </section>
            )}

            {tab === 'find' && (
              <section className={styles.detail} role="tabpanel" aria-label="找找看">
                <FindList place={place} progress={progress} />
                <p className={styles.hint}>{lit ? '✨ 全部找到了！地圖上這個點已經亮起。' : '全部找到，地圖上的這個點會亮起。'}</p>
              </section>
            )}

            {tab === 'notes' && (
              <section className={styles.detail} role="tabpanel" aria-label="手記">
                {place.noteIds.map((id) => {
                  const note = noteById.get(id);
                  return (
                    note && (
                      <details key={id} className={styles.note}>
                        <summary>
                          <span aria-hidden="true">{note.icon}</span> {note.title}
                        </summary>
                        <NotePhoto assetId={note.assetId} fallbackAlt={note.title} />
                        <p>{note.body}</p>
                        {note.price && <PriceLine price={note.price} />}
                      </details>
                    )
                  );
                })}
              </section>
            )}
          </>
        ) : (
          <p className={styles.draft}>內容準備中</p>
        )}
      </div>
    </aside>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  badge?: string;
}) {
  return (
    <button type="button" role="tab" aria-selected={active} className={active ? styles.tabOn : styles.tab} onClick={onClick}>
      <span aria-hidden="true">{icon}</span> {label}
      {badge && <span className={styles.tabBadge}>{badge}</span>}
    </button>
  );
}

/** Inside an opened knowledge card: one link to the whole collection page (e.g. 古埃及文字). */
function MoreLink({ regionId }: { regionId: string }) {
  const c = noteCollections.find((x) => x.id === regionId && x.kind === 'knowledge');
  return (
    c && (
      <p className={styles.more}>
        <Link to={`/knowledge/${c.id}`}>
          {c.icon} 看全部「{c.title}」→
        </Link>
      </p>
    )
  );
}
