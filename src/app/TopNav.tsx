import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { buildNavIndex, matches, type NavItem } from './navIndex';
import { activityById, placeById, regionById } from '../data/content';
import { UpdateBanner } from '../offline/UpdateBanner';
import { emptyHistory, step, sync, visit, type NavHistory } from './navHistory';
import { FONT_SIZES, getFontSize, setFontSize, type FontSize } from './fontSize';
import styles from './TopNav.module.css';

const pageTitles: Record<string, string> = {
  '/journal': '探索日誌',
  '/offline': '離線下載',
  '/glyphs': '象形文字小字典',
  '/deities': '神祇圖鑑',
};

interface Crumb {
  label: string;
  /** Where tapping goes; the last crumb (current page) has none. */
  to?: string;
}

/** 地區 › 地點 › 互動; every level but the current one is a link. */
function useBreadcrumb(): Crumb[] {
  const loc = useLocation();
  const place = useMatch('/place/:id/*');
  const act = useMatch('/place/:id/:activity');
  const region = useMatch('/map/:regionId');
  if (place) {
    const p = placeById.get(place.params.id!);
    if (p) {
      const a = act && activityById.get(act.params.activity!);
      const crumbs: Crumb[] = [
        {
          label: regionById.get(p.regionId)?.nameZh ?? '',
          to: p.kind === 'country' ? '/map' : `/map/${p.regionId}`,
        },
        { label: p.nameZh, to: a ? `/place/${p.id}` : undefined },
      ];
      if (a) crumbs.push({ label: a.label });
      return crumbs;
    }
  }
  if (region) return [{ label: regionById.get(region.params.regionId!)?.nameZh ?? '埃及探索' }];
  if (loc.pathname.startsWith('/notes')) return [{ label: '旅人手記' }];
  if (loc.pathname.startsWith('/knowledge')) return [{ label: '知識卡' }];
  if (loc.pathname.startsWith('/timeline')) return [{ label: '埃及歷史時間線' }];
  if (loc.pathname.startsWith('/collection')) return [{ label: '館藏圖鑑' }];
  if (loc.pathname.startsWith('/food')) return [{ label: '美食圖鑑' }];
  if (loc.pathname.startsWith('/myths')) return [{ label: '神話與小故事' }];
  return [{ label: pageTitles[loc.pathname] ?? '埃及探索' }];
}

export function TopNav() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  // Menu categories start folded; remembered while the app is open.
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set());
  const [fs, setFs] = useState<FontSize>(getFontSize);
  const crumbs = useBreadcrumb();
  const navigate = useNavigate();
  // The whole-map links also reset the zoom, even when already on /map.
  const toWholeMap = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate('/map', { state: { reset: Date.now() } });
  };
  const loc = useLocation();
  const groups = useMemo(() => buildNavIndex(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [loc.pathname]);

  // 上一頁／下一頁: our own history of the last few screens (not the browser's).
  const [hist, setHist] = useState<NavHistory>(emptyHistory);
  const ownNav = useRef<string | null>(null);
  const screen = loc.pathname + loc.search;
  useEffect(() => {
    setHist((h) => (ownNav.current === screen ? h : ownNav.current === null ? sync(h, screen) : visit(h, screen)));
    ownNav.current = null;
  }, [screen]);
  const goStep = (dir: -1 | 1) => {
    const next = step(hist, dir);
    if (next === hist) return;
    ownNav.current = next.entries[next.index];
    setHist(next);
    navigate(next.entries[next.index]);
  };
  const canBack = hist.index > 0;
  const canFwd = hist.index < hist.entries.length - 1;
  useEffect(() => {
    if (open) {
      setQ('');
      // Don't pop the keyboard on touch devices; focus search on desktop.
      if (matchMedia('(pointer: fine)').matches) inputRef.current?.focus();
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const filtered = groups
    .map((g) => ({
      ...g,
      sections: g.sections
        .map((s) => ({ ...s, items: s.items.filter((i) => matches(i, q)) }))
        .filter((s) => s.items.length),
    }))
    .filter((g) => g.sections.length);
  const first = filtered[0]?.sections[0]?.items[0];

  return (
    <header className={styles.bar}>
      <Link to="/map" onClick={toWholeMap} className={styles.home} aria-label="回到埃及全境地圖">
        <img src={`${import.meta.env.BASE_URL}icons/icon.svg`} alt="" width={28} height={28} />
      </Link>
      <nav className={styles.crumbs} aria-label="目前位置">
        {crumbs.map((c, i) => (
          <span key={i} className={styles.crumb}>
            {i > 0 && (
              <span className={styles.sep} aria-hidden="true">
                ›
              </span>
            )}
            {c.to ? (
              <Link to={c.to} onClick={c.to === '/map' ? toWholeMap : undefined} className={styles.crumbLink}>
                {c.label}
              </Link>
            ) : (
              <span className={styles.current} aria-current="page">
                {c.label}
              </span>
            )}
          </span>
        ))}
      </nav>
      <UpdateBanner />
      <div className={styles.histBtns}>
        <button type="button" className={styles.histBtn} disabled={!canBack} onClick={() => goStep(-1)} aria-label="上一頁">
          ‹
        </button>
        <button type="button" className={styles.histBtn} disabled={!canFwd} onClick={() => goStep(1)} aria-label="下一頁">
          ›
        </button>
      </div>
      <button
        ref={btnRef}
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? '✕' : '☰'} 目錄
      </button>
      {open && (
        <>
          <div className={styles.backdrop} onClick={() => setOpen(false)} />
          <div id="site-menu" className={styles.menu} role="dialog" aria-label="全部內容">
            <div className={styles.searchRow}>
              <input
                ref={inputRef}
                className={styles.search}
                type="search"
                placeholder="搜尋地點、互動…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && first) navigate(first.to);
                }}
                aria-label="搜尋"
              />
              <div className={styles.fontSize} role="radiogroup" aria-label="字體大小">
                {FONT_SIZES.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={fs === f.id}
                    aria-label={`字體${f.label}`}
                    style={{ fontSize: 13 + i * 3 }}
                    onClick={() => {
                      setFontSize(f.id);
                      setFs(f.id);
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.groups}>
              {filtered.map((g) => {
                const searching = !!q.trim();
                const count = g.sections.reduce((n, s) => n + s.items.length, 0);
                // A one-link group (地圖) needs no folding.
                if (count === 1 && !g.sections[0].title)
                  return (
                    <section key={g.title}>
                      <ul>
                        <NavLink it={g.sections[0].items[0]} />
                      </ul>
                    </section>
                  );
                const isOpen = searching || openGroups.has(g.title);
                return (
                  <section key={g.title}>
                    <button
                      type="button"
                      className={styles.fold}
                      aria-expanded={isOpen}
                      onClick={() => toggle(setOpenGroups, g.title)}
                    >
                      <span>{g.title}</span>
                      <span className={styles.count}>{count}</span>
                      <span className={styles.chev} aria-hidden="true">
                        {isOpen ? '▾' : '▸'}
                      </span>
                    </button>
                    {isOpen &&
                      g.sections.map((s, i) => {
                        if (!s.title)
                          return (
                            <ul key={i}>
                              {s.items.map((it) => (
                                <NavLink key={it.id} it={it} />
                              ))}
                            </ul>
                          );
                        const key = `${g.title}/${s.title}`;
                        const subOpen = searching || openGroups.has(key);
                        return (
                          <div key={key} className={styles.sub2}>
                            <button
                              type="button"
                              className={styles.fold2}
                              aria-expanded={subOpen}
                              onClick={() => toggle(setOpenGroups, key)}
                            >
                              <span>{s.title}</span>
                              <span className={styles.count}>{s.items.length}</span>
                              <span className={styles.chev} aria-hidden="true">
                                {subOpen ? '▾' : '▸'}
                              </span>
                            </button>
                            {subOpen && (
                              <ul>
                                {s.items.map((it) => (
                                  <NavLink key={it.id} it={it} />
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                  </section>
                );
              })}
              {!filtered.length && <p className={styles.empty}>找不到「{q}」</p>}
            </div>
          </div>
        </>
      )}
    </header>
  );
}

function toggle(set: (fn: (s: Set<string>) => Set<string>) => void, key: string) {
  set((s) => {
    const n = new Set(s);
    if (n.has(key)) n.delete(key);
    else n.add(key);
    return n;
  });
}

function NavLink({ it }: { it: NavItem }) {
  return (
    <li>
      <Link to={it.to} className={it.muted ? styles.muted : undefined}>
        {it.icon && <span aria-hidden="true">{it.icon} </span>}
        {it.label}
        {it.sub && (
          <span className={`${styles.sub} en`} lang="en">
            {it.sub}
          </span>
        )}
      </Link>
    </li>
  );
}
