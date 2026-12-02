import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { OutLink } from '../../app/OutLink';
import { STAT_MAX, VITAL, choose, endingFor, isOver, newLife, next, type LifeState, type StatKey, type Stats } from '../../games/lives';
import { lifeById, lives, type Backdrop, type Life } from '../livesData';
import { resolveDayLink } from '../dayLinks';
import pages from '../Pages.module.css';
import { GameHead } from './GameHead';
import styles from './Games.module.css';
import ls from './Lives.module.css';

const SEEN_KEY = 'travelmap-lives-endings';

function loadSeen(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveSeen(ids: string[]) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
  } catch {
    /* private mode: endings just aren't remembered */
  }
}

/** Sky from morning (start of life) to dusk (old age). */
function sky(p: number): [string, string] {
  if (p < 0.2) return ['#8fb8d8', '#f3c58b'];
  if (p < 0.75) return ['#7fb6dc', '#d8ecf5'];
  return ['#c9805a', '#f2c38b'];
}

function Backdrop({ kind }: { kind: Backdrop }) {
  if (kind === 'pyramid')
    return (
      <g>
        <rect y={112} width={320} height={28} fill="#e2c48e" />
        <path d="M150 112 L215 46 L280 112 Z" fill="#e9d7ae" stroke="#c9a96a" />
        <path d="M215 46 L280 112 L250 112 Z" fill="#d4b77f" />
        <path d="M262 112 L292 82 L320 110 L320 112 Z" fill="#dcc391" />
        <path d="M0 126 Q 80 120 160 128 T 320 124 L320 132 Q 240 136 160 134 T 0 134 Z" fill="#5b9bb0" opacity={0.8} />
      </g>
    );
  if (kind === 'temple')
    return (
      <g>
        <rect y={108} width={320} height={32} fill="#dcc391" />
        <rect y={122} width={320} height={10} fill="#5b9bb0" opacity={0.85} />
        <path d="M180 108 L188 54 L222 54 L230 108 Z" fill="#e6d3a4" stroke="#b89a5e" />
        <path d="M250 108 L258 54 L292 54 L300 108 Z" fill="#e6d3a4" stroke="#b89a5e" />
        <rect x={230} y={74} width={20} height={34} fill="#cbb17a" />
        <rect x={233} y={86} width={14} height={22} fill="#6e5a35" />
        <path d="M150 108 L150 76" stroke="#7a5b2c" strokeWidth={3} />
        <path d="M150 78 q -14 -6 -22 4 M150 78 q 14 -6 22 4 M150 78 q -6 -12 -16 -10 M150 78 q 6 -12 16 -10" stroke="#5f8a3a" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      <rect y={92} width={170} height={48} fill="#4d8fa6" />
      <path d="M160 140 L176 84 L196 84 L212 140 Z" fill="#a79b86" stroke="#7d725f" />
      <rect y={112} width={320} height={28} x={212} fill="#dcc391" />
      <rect x={212} y={124} width={108} height={8} fill="#5b9bb0" opacity={0.85} />
      <path d="M240 112 L246 60 L252 112 M232 76 L260 76 M236 88 L256 88" stroke="#6b6b6b" strokeWidth={2} fill="none" />
      <path d="M270 112 h 30 v -14 h -30 Z M285 98 a 9 9 0 0 1 -9 -9 h 18 a 9 9 0 0 1 -9 9 Z" fill="#f2efe6" stroke="#c9b991" />
      <path d="M276 88 a 9 8 0 0 1 18 0 Z" fill="#f2efe6" stroke="#c9b991" />
    </g>
  );
}

/** 示意 picture: the event's icon over the life's backdrop; the sky turns from morning to dusk as the life goes on. */
function LifeScene({ life, icon, age, p }: { life: Life; icon: string; age: string; p: number }) {
  const [top, bottom] = sky(p);
  const st = Math.min(Math.max(p, 0.04), 0.96);
  const sx = 20 + st * 280;
  const sy = 96 - Math.sin(Math.PI * st) * 70;
  return (
    <svg className={ls.scene} viewBox="0 0 320 140" role="img" aria-label={`${life.name}，${age}（示意）`}>
      <defs>
        <linearGradient id="life-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: top, transition: 'stop-color .6s' }} />
          <stop offset="1" style={{ stopColor: bottom, transition: 'stop-color .6s' }} />
        </linearGradient>
      </defs>
      <rect width="320" height="140" fill="url(#life-sky)" />
      <circle cx={sx} cy={sy} r={11} fill="#f7d36b" className={ls.sun} />
      <Backdrop kind={life.backdrop} />
      <text x={80} y={100} textAnchor="middle" fontSize={50}>
        {icon}
      </text>
      <rect x={8} y={8} width={62} height={24} rx={12} fill="rgba(255,255,255,.85)" />
      <text x={39} y={25} textAnchor="middle" fontSize={14} fontWeight={700} fill="#292720">
        {age}
      </text>
    </svg>
  );
}

const allEndings = (l: Life) => [...l.endings, l.fails.food, l.fails.family];

const STAT_ICON: Record<StatKey, string> = { food: '🍞', family: '❤️', wish: '⭐' };

function fmt(p: Partial<Stats>) {
  return (Object.keys(p) as StatKey[]).map((k) => `${STAT_ICON[k]}${p[k]! > 0 ? '+' : '−'}${Math.abs(p[k]!)}`).join(' ');
}

function Meters({ life, s }: { life: Life; s: LifeState }) {
  const names: Record<StatKey, string> = { food: '溫飽', family: '家人', wish: life.wish };
  return (
    <ul className={ls.meters} aria-label="人生數值">
      {(['food', 'family', 'wish'] as StatKey[]).map((k) => {
        const d = s.delta[k];
        return (
          <li key={k} className={`${ls.meter} ${VITAL.includes(k) && s.stats[k] <= 1 ? ls.danger : ''}`} aria-label={`${names[k]} ${s.stats[k]} / ${STAT_MAX}`}>
            <span aria-hidden="true">{STAT_ICON[k]}</span>
            <span className={ls.meterName}>{names[k]}</span>
            <span className={ls.pips} aria-hidden="true">
              {Array.from({ length: STAT_MAX }, (_, n) => (
                <i key={n} className={n < s.stats[k] ? ls.pipOn : ls.pip} />
              ))}
            </span>
            {d ? <span className={d > 0 ? ls.up : ls.down}>{d > 0 ? `+${d}` : d}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}

function Picker() {
  const [seen] = useState(loadSeen);
  return (
    <div>
      <GameHead id="lives" />
      <p className={styles.lead}>選一個人，替這個人做選擇，過完一生</p>
      <ul className={styles.hubGrid}>
        {lives.map((l) => {
          const all = allEndings(l);
          const got = all.filter((e) => seen.includes(e.id)).length;
          return (
            <li key={l.id}>
              <Link to={`/games/lives?who=${l.id}`} className={styles.hubTile}>
                <span className={styles.hubIcon} aria-hidden="true">
                  {l.icon}
                </span>
                <span className={styles.hubName}>
                  {l.name}
                  <span className={styles.tag}>
                    {l.tag} · {l.years}
                    {got > 0 && ` · 結局 ${got}/${all.length}`}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <details className={styles.rules}>
        <summary>怎麼玩</summary>
        <ul>
          <li>每個人一生有 10 件事，每次從 2～3 個選項裡選一個。</li>
          <li>🍞 溫飽、❤️ 家人、⭐ 心願會跟著選擇變化，最後決定結局。</li>
          <li>⚠️ 有些年頭日子難過，不管選什麼都會扣數值。有些選項要碰運氣。</li>
          <li>🍞 或 ❤️ 掉到 0，這一生就提早結束。⭐ 歸零不會結束，只是少了點盼頭。</li>
          <li>人物是虛構的；有 📜 史實 的地方是真實歷史，點開可看出處。</li>
          <li>有些事件每次玩會不一樣，結局也可以收集。</li>
          <li>
            想看古埃及人平常的一天：<Link to="/day">☀️ 古埃及人的一天</Link>
          </li>
        </ul>
      </details>
    </div>
  );
}

const runKey = (id: string) => `travelmap-lives-run-${id}`;

function loadRun(id: string, sizes: number[]): LifeState | undefined {
  try {
    const raw = sessionStorage.getItem(runKey(id));
    if (!raw) return undefined;
    const s = JSON.parse(raw) as LifeState;
    // Story data may have changed since it was saved: only resume a run that still fits.
    const fits = Array.isArray(s.picks) && s.picks.length === sizes.length && s.picks.every((p, k) => Number.isInteger(p) && p >= 0 && p < sizes[k]);
    // A finished life starts over instead of reopening on its ending.
    return fits && typeof s.i === 'number' && s.stats && !isOver(s, sizes.length) ? s : undefined;
  } catch {
    return undefined;
  }
}

function saveRun(id: string, s: LifeState) {
  try {
    sessionStorage.setItem(runKey(id), JSON.stringify(s));
  } catch {
    /* storage unavailable: progress just isn't kept */
  }
}

function Play({ life }: { life: Life }) {
  const navigate = useNavigate();
  const sizes = life.slots.map((x) => x.length);
  const [s, setS] = useState<LifeState>(() => loadRun(life.id, sizes) ?? newLife(sizes));
  const [fact, setFact] = useState(false);
  // Keep the life in progress for this tab, so coming back (reload, back button) resumes it.
  useEffect(() => saveRun(life.id, s), [life.id, s]);
  const [seen, setSeen] = useState(loadSeen);
  const n = life.slots.length;
  const over = isOver(s, n);
  const ev = over ? undefined : life.slots[s.i][s.picks[s.i]];
  const ending = over ? endingFor(life.endings, s, life.fails) : undefined;

  const restart = () => {
    setS(newLife(sizes));
    setFact(false);
  };
  const advance = () => {
    const ns = next(s);
    setS(ns);
    setFact(false);
    if (isOver(ns, n)) {
      const e = endingFor(life.endings, ns, life.fails);
      if (!seen.includes(e.id)) {
        const v = [...seen, e.id];
        setSeen(v);
        saveSeen(v);
      }
    }
  };

  return (
    <div>
      <div className={styles.head}>
        <button type="button" className={styles.back} onClick={() => navigate('/games/lives', { replace: true })} aria-label="換一個人">
          ‹
        </button>
        <h2 className={styles.title}>
          {life.icon} {life.name}的一生
        </h2>
        <span className={styles.score}>
          <strong>{Math.min(s.i + 1, n)}</strong> / {n}
        </span>
      </div>

      <LifeScene life={life} icon={ev?.icon ?? ending!.icon} age={ev?.age ?? (s.failed ? life.slots[s.i][s.picks[s.i]].age : '晚年')} p={over ? 1 : s.i / (n - 1)} />
      <Meters life={life} s={s} />

      {ev && (
        <section className={ls.card} aria-live="polite">
          {s.i === 0 && <p className={ls.intro}>{life.intro}</p>}
          <p className={ls.when}>{ev.year}</p>
          <h3 className={ls.evTitle}>{ev.title}</h3>
          <p className={ls.text}>{ev.text}</p>
          {ev.pressure && <p className={ls.pressure}>⚠️ 這段日子不好過：{fmt(ev.pressure)}</p>}
          <div className={styles.options}>
            {ev.choices.map((c, k) => {
              const done = s.chosen !== null;
              return (
                <button
                  key={k}
                  type="button"
                  className={`${styles.option} ${done && k === s.chosen ? ls.picked : ''}`}
                  disabled={done && k !== s.chosen}
                  aria-pressed={done ? k === s.chosen : undefined}
                  onClick={() => setS(choose(s, k, c, ev.pressure))}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          {s.chosen !== null && (
            <>
              <p className={styles.note}>{ev.choices[s.chosen].result}</p>
              {s.mishap && <p className={ls.mishap}>😣 {ev.choices[s.chosen].risk!.text}</p>}
              {s.failed && <p className={ls.mishap}>{s.failed === 'food' ? '🍞 溫飽' : '❤️ 家人'}歸零了……</p>}
              {fact && ev.fact && (
                <div className={ls.fact}>
                  <p>{ev.fact.text}</p>
                  <p className={pages.small}>
                    出處：
                    {ev.fact.sources.map((src, k) => (
                      <span key={src.title}>
                        {k > 0 && '、'}
                        {src.url ? (
                          <a href={src.url} target="_blank" rel="noreferrer">
                            {src.title}
                          </a>
                        ) : (
                          src.title
                        )}
                      </span>
                    ))}
                  </p>
                </div>
              )}
              <div className={styles.row}>
                {ev.fact && (
                  <button type="button" className={styles.chip} aria-expanded={fact} onClick={() => setFact((f) => !f)}>
                    📜 史實
                  </button>
                )}
                {(ev.links ?? []).map((l) => {
                  const r = resolveDayLink(l);
                  return (
                    r && (
                      <OutLink key={`${l.kind}:${l.id}`} to={r.to} className={styles.chip}>
                        {r.label}
                      </OutLink>
                    )
                  );
                })}
                <span style={{ flex: 1 }} />
                <button type="button" className={pages.primary} onClick={advance}>
                  {s.failed || s.i + 1 >= n ? '看結局 ▶' : '下一件事 ▶'}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {ending && (
        <div className={styles.result} aria-live="polite">
          <p className={styles.big}>{ending.icon}</p>
          {s.failed && <p className={pages.small}>這一生提早結束了</p>}
          <p>
            <strong>{ending.title}</strong>
          </p>
          <p>{ending.text}</p>
          <ul className={ls.endings} aria-label="這個人的結局">
            {allEndings(life).map((e) => (
              <li key={e.id} className={seen.includes(e.id) ? ls.got : ls.locked} title={seen.includes(e.id) ? e.title : '還沒遇到'}>
                {seen.includes(e.id) ? `${e.icon} ${e.title}` : '❔'}
              </li>
            ))}
          </ul>
          <div className={styles.row} style={{ justifyContent: 'center' }}>
            <button type="button" className={pages.primary} onClick={restart}>
              再活一次
            </button>
            <Link to="/games/lives" replace className={styles.chip}>
              換一個人
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/** 三個埃及人的一生: pick a person, then make one choice per event through their life. */
export function LivesGame() {
  const [params] = useSearchParams();
  const life = lifeById.get(params.get('who') ?? '');
  return life ? <Play key={life.id} life={life} /> : <Picker />;
}
