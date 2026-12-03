import { useState, type ReactNode } from 'react';
import { OutLink } from '../app/OutLink';
import { assetById, assetUrl } from '../data/content';
import { markActivityDone } from '../progress/store';
import { CASES, isDone, isLast, light, next, pick, startUsurp, type Scene } from '../games/usurp';
import lab from './Lab.module.css';
import hs from './Hotspot.module.css';

const STONE = '#dcc79c';
const LINE = '#b89b68';
const CUT = '#5a4630';
const GHOST = '#a33b2f';
const HIERO = { fontFamily: 'Hiero, sans-serif' };

/** Wraps hieroglyphs so they use the subset font inside normal text. */
function withGlyphs(text: string): ReactNode[] {
  return text.split(/([\u{13000}-\u{1342F}]+)/u).map((part, k) =>
    k % 2 ? (
      <span key={k} style={HIERO}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** The real thing, shown once the case is answered. */
function Photo({ id }: { id: string }) {
  const a = assetById.get(id);
  const src = assetUrl(id);
  if (!a || !src) return null;
  return (
    <figure style={{ margin: '8px 0 0' }}>
      <img
        src={src}
        alt={a.alt}
        loading="lazy"
        style={{ width: '100%', maxHeight: 260, objectFit: 'contain', background: 'var(--panel-2)', borderRadius: 12, display: 'block' }}
      />
      <figcaption style={{ fontSize: 'calc(12px * var(--fs))', color: 'var(--muted)', marginTop: 4 }}>
        📷 {a.alt} · {a.credit} · {a.license}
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

/** Rough chiselled patch: a darker fill with scratch marks. */
function Hacked({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const marks = Array.from({ length: Math.round((w * h) / 90) }, (_, k) => {
    const mx = x + 3 + ((k * 37) % Math.max(1, w - 6));
    const my = y + 3 + ((k * 23) % Math.max(1, h - 6));
    return <line key={k} x1={mx} y1={my} x2={mx + 4} y2={my + 3} stroke={CUT} strokeWidth={1.2} opacity={0.6} />;
  });
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="#c4ab78" />
      {marks}
    </g>
  );
}

function Wall({ children }: { children: ReactNode }) {
  return (
    <>
      <rect width={320} height={170} fill={STONE} />
      {[42, 85, 128].map((y) => (
        <line key={y} x1={0} x2={320} y1={y} y2={y} stroke={LINE} strokeWidth={1} />
      ))}
      {children}
    </>
  );
}

function Draw({ scene, lit }: { scene: Scene; lit: boolean }) {
  const ghost = { fill: 'none', stroke: GHOST, strokeWidth: 2, strokeDasharray: '5 4' };
  switch (scene) {
    case 'figure':
      return (
        <Wall>
          {/* Amun on the right: plumes, body, staff */}
          <g fill="none" stroke={CUT} strokeWidth={2.5}>
            <path d="M226,22 L228,48 M234,22 L232,48" />
            <circle cx={230} cy={58} r={9} />
            <path d="M230,67 L230,118 M222,78 L240,78 M224,118 L222,150 M236,118 L238,150" />
            <path d="M214,74 L214,150" />
          </g>
          {/* hacked-out king on the left */}
          <path d="M92,40 L112,40 L114,62 L124,72 L124,118 L118,150 L86,150 L80,118 L80,72 L90,62Z" fill="#c4ab78" />
          {Array.from({ length: 16 }, (_, k) => (
            <line key={k} x1={84 + ((k * 13) % 34)} y1={50 + ((k * 29) % 95)} x2={90 + ((k * 13) % 34)} y2={54 + ((k * 29) % 95)} stroke={CUT} strokeWidth={1.2} opacity={0.6} />
          ))}
          <Hacked x={140} y={30} w={24} h={64} />
          <rect x={140} y={30} width={24} height={64} rx={12} fill="none" stroke={CUT} strokeWidth={2} />
          {lit && (
            <g>
              <path d="M94,30 C96,22 110,22 112,30 L110,42 L96,42Z" {...ghost} />
              <circle cx={103} cy={52} r={9} {...ghost} />
              <path d="M103,61 L103,112 M90,76 L118,76 M96,112 L92,148 M110,112 L114,148" {...ghost} />
              <text x={152} y={58} fontSize={14} textAnchor="middle" fill={GHOST} opacity={0.75} style={HIERO}>
                𓇳
              </text>
              <text x={152} y={80} fontSize={14} textAnchor="middle" fill={GHOST} opacity={0.75} style={HIERO}>
                𓄤
              </text>
            </g>
          )}
        </Wall>
      );
    case 'word':
      return (
        <Wall>
          <rect x={130} y={10} width={60} height={150} rx={28} fill="none" stroke={CUT} strokeWidth={2.5} />
          <Hacked x={138} y={20} w={44} h={82} />
          <text x={160} y={140} fontSize={30} textAnchor="middle" fill={CUT} style={HIERO}>
            𓊵
          </text>
          {[60, 250].map((x) => (
            <text key={x} x={x} y={100} fontSize={30} textAnchor="middle" fill={CUT} opacity={0.55} style={HIERO}>
              𓋹𓄤
            </text>
          ))}
          {lit && (
            <g fill={GHOST} opacity={0.8} style={HIERO} fontSize={24} textAnchor="middle">
              <text x={160} y={46}>𓇋</text>
              <text x={160} y={72}>𓅓</text>
              <text x={160} y={96}>𓈖</text>
            </g>
          )}
        </Wall>
      );
    case 'stela':
      return (
        <>
          <rect width={320} height={170} fill="#e9dcc0" />
          <path d="M90,165 L90,40 C90,8 230,8 230,40 L230,165Z" fill={STONE} stroke={LINE} strokeWidth={2} />
          <path d="M120,30 C140,18 180,18 200,30" fill="none" stroke={CUT} strokeWidth={2} />
          <rect x={136} y={44} width={48} height={86} rx={6} fill="#cdb589" />
          <rect x={142} y={50} width={36} height={74} rx={18} fill="none" stroke={CUT} strokeWidth={2} />
          <g fill={CUT} style={HIERO} fontSize={20} textAnchor="middle">
            <text x={160} y={76}>𓇳</text>
            <text x={160} y={98}>𓊵</text>
            <text x={160} y={118}>𓋹</text>
          </g>
          {[140, 150].map((y) => (
            <line key={y} x1={104} x2={216} y1={y} y2={y} stroke={CUT} strokeWidth={1.5} opacity={0.5} />
          ))}
          {lit && (
            <g fill={GHOST} opacity={0.55} style={HIERO} fontSize={18} textAnchor="middle">
              <text x={168} y={70}>𓆣</text>
              <text x={152} y={92}>𓄤</text>
              <text x={168} y={114}>𓍶</text>
            </g>
          )}
        </>
      );
    case 'statue':
      return (
        <>
          <rect width={320} height={170} fill="#e9dcc0" />
          <rect x={0} y={150} width={320} height={20} fill={LINE} />
          <g fill={STONE} stroke={LINE} strokeWidth={2}>
            <path d="M144,14 L176,14 L180,40 L172,46 L148,46 L140,40Z" />
            <path d="M136,50 L184,50 L190,96 L130,96Z" />
            <path d="M136,96 L184,96 L180,150 L140,150Z" />
          </g>
          <rect x={146} y={98} width={28} height={48} rx={13} fill="none" stroke={CUT} strokeWidth={3.5} />
          <g fill={CUT} style={HIERO} fontSize={17} textAnchor="middle">
            <text x={160} y={119}>𓇳</text>
            <text x={160} y={140}>𓌀</text>
          </g>
          {lit && <rect x={176} y={104} width={12} height={28} rx={6} {...ghost} />}
          {lit && (
            <text x={194} y={122} fontSize={11} fill={GHOST}>
              ← 較淺的舊刻痕
            </text>
          )}
        </>
      );
    case 'pylon':
      return (
        <>
          <rect width={320} height={170} fill="#e9dcc0" />
          <path d="M60,165 L84,20 L236,20 L260,165Z" fill={STONE} stroke={LINE} strokeWidth={2} />
          <path d="M90,150 L104,44 L216,44 L230,150Z" fill="#cdb589" />
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 6 }, (_, c) => {
              const x = 106 + c * 18;
              const y = 50 + r * 16;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={x} y={y} width={16} height={14} fill={STONE} stroke={LINE} />
                  {lit && (r + c) % 2 === 0 && (
                    <g stroke={GHOST} strokeWidth={1}>
                      <circle cx={x + 8} cy={y + 4} r={2.5} fill={GHOST} />
                      <path d={`M${x + 8},${y + 6} L${x + 4},${y + 12} M${x + 8},${y + 6} L${x + 8},${y + 12} M${x + 8},${y + 6} L${x + 12},${y + 12}`} />
                    </g>
                  )}
                </g>
              );
            }),
          )}
        </>
      );
  }
}

/** 誰改了名字？ Look at a wall, shine a raking light, then name who erased or re-carved it. */
export function NameErase({ activityId }: { activityId: string }) {
  const [s, setS] = useState(startUsurp);
  const c = CASES[s.i];
  const done = isDone(s);

  return (
    <div className={lab.lab}>
      <p className={lab.question}>法老的名字為什麼被鑿掉、改刻？</p>
      <p className={lab.how}>古埃及的牆上常有被鑿掉或改刻的名字。先看，再打斜光找痕跡，然後猜猜是誰做的。</p>
      <div className={hs.dots} aria-label={`第 ${s.i + 1} 案，共 ${CASES.length} 案`}>
        {CASES.map((x, k) => (
          <span key={x.id} className={k <= s.i ? hs.on : undefined} />
        ))}
      </div>
      <p style={{ margin: 0 }}>
        <b>📍 {c.where}</b>
        <br />
        {c.look}
      </p>
      <svg className={lab.chart} viewBox="0 0 320 170" role="img" aria-label={s.lit ? c.clue : c.look}>
        <Draw scene={c.scene} lit={s.lit} />
        <text x={314} y={164} fontSize={9} textAnchor="end" fill="#7a6a50">
          示意
        </text>
      </svg>
      {!s.lit ? (
        <div className={lab.actions}>
          <button type="button" className={lab.primary} onClick={() => setS(light)}>
            🔦 打斜光看看
          </button>
        </div>
      ) : (
        <>
          <p className={hs.card} style={{ margin: 0 }}>
            {withGlyphs(c.clue)}
          </p>
          <p style={{ margin: 0, fontWeight: 600 }}>{c.question}</p>
          <div className={hs.choices}>
            {c.options.map((o, k) => (
              <button
                key={o}
                type="button"
                className={s.picked === null ? undefined : k === c.answer ? hs.right : k === s.picked ? hs.wrong : undefined}
                aria-pressed={s.picked === k}
                onClick={() => {
                  const n = pick(s, k);
                  setS(n);
                  if (isDone(n)) markActivityDone(activityId);
                }}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      )}
      {s.picked !== null && (
        <div className={hs.card} aria-live="polite">
          <p>
            <b>{s.picked === c.answer ? '答對了！' : `答案是「${c.options[c.answer]}」。`}</b> {c.explain}
          </p>
          <Photo id={c.photoId} />
        </div>
      )}
      <div className={lab.actions}>
        {s.picked !== null && !isLast(s) && (
          <button type="button" className={lab.primary} onClick={() => setS(next)}>
            下一案
          </button>
        )}
        {done && (
          <button type="button" onClick={() => setS(startUsurp())}>
            重來
          </button>
        )}
      </div>
      {done && (
        <div className={lab.explain}>
          <p>
            破案 {s.score}／{CASES.length}。
          </p>
          <p>
            古埃及人相信名字是人的一部分：名字還被念、還刻著，人就能在來世活下去。鑿掉名字，像讓他再死一次。但改名不一定是仇恨，也可能是省下雕新像的工夫、把前人的功勞收為己有，或宣示自己才是正統。
          </p>
          <p>到現場找找：王名圈比牆面低一截、刻痕特別深，或人形只剩粗糙輪廓的地方。斜陽下最明顯。</p>
          <p>
            <OutLink to="/knowledge/writing">看「抹名與改名」知識卡 →</OutLink>
          </p>
          <p>
            <span className={lab.tag}>簡化</span> 圖是示意；真實的鑿痕與改刻往往更細微，要靠斜光和經驗判斷。
          </p>
        </div>
      )}
    </div>
  );
}
