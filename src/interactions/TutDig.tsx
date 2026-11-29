import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ActivityPhotos } from '../pages/ActivityPhotos';
import { markActivityDone } from '../progress/store';
import { ANTE, anteDone, dig, LAYERS, LIGHT, SEASONS, seasonsLeft, shine, SPOTS, startDig, type Layer } from '../games/tut';
import styles from './Lab.module.css';
import p from './Pyramid.module.css';
import t from './Tut.module.css';

/**
 * 找圖坦卡門：三幕。
 * 1 挖掘：在帝王谷裡挑地方挖，找到小屋底下的石階
 * 2 燭光：拿蠟燭從小洞往前室裡照
 * 3 開棺：封牆 → 四層木龕 → 石棺 → 三層人形棺 → 黃金面具
 */
const ACTS = ['挖掘', '燭光', '開棺'] as const;

/** 哈利·伯頓（Harry Burton）1922–25 年在墓裡拍的照片，點開才顯示。 */
const THEN = '當年照片';
const ACT_PHOTOS = {
  dig: ['tut-photo-entrance'],
  candle: ['tut-photo-chariots', 'tut-photo-ante', 'tut-photo-guardians'],
} as const;
const LAYER_PHOTOS: Record<Layer['kind'], string[]> = {
  wall: ['tut-photo-guardians'],
  shrine: ['tut-photo-shrine'],
  sarcophagus: ['tut-photo-shrine'],
  coffin: ['tut-photo-coffin'],
  mask: ['tut-photo-coffin', 'tut-mask-photo'],
};

const GOLD = '#d9ad3e';
const GOLD_LIGHT = '#f0c95a';
const GOLD_DARK = '#8a6a1a';
const BLUE = '#1f3f8a';
const FAIENCE = '#2f7fa0';
const RED = '#a8402e';

export function TutDig({ activityId }: { activityId: string }) {
  const [act, setAct] = useState(0);
  const [dug, setDug] = useState(startDig);
  const [seen, setSeen] = useState<string[]>([]);
  const [opened, setOpened] = useState(0);
  const [explained, setExplained] = useState(false);
  const done = [dug.found, anteDone(seen), opened === LAYERS.length - 1];
  const reached = (i: number) => i === 0 || done[i - 1];

  return (
    <div className={styles.lab}>
      <p className={styles.question}>三千年沒人找到的法老墓，藏在哪裡？</p>
      <ol className={p.steps} aria-label="章節">
        {ACTS.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              aria-current={act === i ? 'step' : undefined}
              className={`${p.step} ${act === i ? p.on : ''} ${done[i] ? p.done : ''}`}
              disabled={!reached(i)}
              onClick={() => setAct(i)}
            >
              <span>{done[i] ? '✓' : i + 1}</span>
              {name}
            </button>
          </li>
        ))}
      </ol>

      {act === 0 && <Valley state={dug} onDig={(id) => setDug((cur) => dig(cur, id))} />}
      {act === 1 && <Candle seen={seen} onShine={(x, y) => setSeen((cur) => shine(cur, x, y))} />}
      {act === 2 && <Chamber opened={opened} onOpen={() => setOpened((k) => Math.min(k + 1, LAYERS.length - 1))} />}

      <div className={styles.actions}>
        {act < 2 && done[act] && (
          <button type="button" className={styles.primary} onClick={() => setAct(act + 1)}>
            下一步：{ACTS[act + 1]} →
          </button>
        )}
        {act === 2 && !done[2] && (
          <button type="button" className={styles.primary} onClick={() => setOpened((k) => k + 1)}>
            打開：{LAYERS[opened].label}
          </button>
        )}
        {act === 2 && done[2] && !explained && (
          <button
            type="button"
            className={styles.primary}
            onClick={() => {
              setExplained(true);
              markActivityDone(activityId);
            }}
          >
            看完整解釋
          </button>
        )}
      </div>

      {explained && (
        <div className={styles.explain}>
          <p>
            圖坦卡門大約九歲登基、十九歲左右過世，在位不到十年。他的墓（編號 KV62）比其他國王小得多，可能是匆忙改用別人的墓。
          </p>
          <p>
            正因為入口被後來的碎石和小屋蓋住，它成了帝王谷唯一幾乎完整保存的法老墓。從發現到全部清點完，卡特花了十年，
            記錄了五千多件文物，今天多半在<Link to="/place/gem">大埃及博物館</Link>。圖坦卡門本人則一直留在 KV62，躺在前室的玻璃櫃裡。
          </p>
          <p>
            卡納馮勳爵在開墓後幾個月就因感染過世，「法老的詛咒」傳說由此而來，但卡特本人又活了十六年。
          </p>
          <p>
            <span className={styles.tag}>簡化</span> 挖掘地點和順序是簡化過的；真實的搜尋花了好幾季，靠的是系統性地清到岩盤。圖畫皆為示意。
          </p>
        </div>
      )}
    </div>
  );
}

/* ───────── 第一幕：挖掘 ───────── */

function Valley({ state, onDig }: { state: ReturnType<typeof startDig>; onDig: (id: string) => void }) {
  const [last, setLast] = useState<string | null>(null);
  const uid = useId();
  const left = seasonsLeft(state);
  const spot = SPOTS.find((x) => x.id === last);
  const hint = !state.found && (left === 0 || state.dug.includes('kv9'));
  const go = (id: string) => {
    if (state.found || state.dug.includes(id)) return;
    setLast(id);
    onDig(id);
  };

  return (
    <>
      <div className={t.head}>
        <span className={t.date}>{state.found ? '1922.11.4' : '1917–1922'}</span>
        {!state.found && (
          <span className={t.lamps} aria-label={`經費還能挖 ${left} 處`}>
            經費
            {Array.from({ length: SEASONS }, (_, i) => (
              <i key={i} className={i < left ? undefined : t.spent} />
            ))}
          </span>
        )}
      </div>
      {!state.found && state.dug.length === 0 && (
        <p className={styles.how}>卡特已在帝王谷挖了五季，一無所獲。卡納馮勳爵答應再資助最後一次。點地圖挑地方挖。</p>
      )}
      <svg className={t.scene} viewBox="0 0 320 200" role="img" aria-label={`示意：帝王谷地圖，已挖 ${state.dug.length} 處`}>
        <defs>
          <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbe9c2" />
            <stop offset="1" stopColor="#f1cf92" />
          </linearGradient>
        </defs>
        <rect width={320} height={200} fill={`url(#${uid}sky)`} />
        {/* 背後的庫爾恩山，形狀像金字塔 */}
        <path d="M70,80 L152,10 L166,14 L250,80Z" fill="#dcb67c" />
        <path d="M152,10 L166,14 L196,46 L176,40Z" fill="#e8c993" />
        <path d="M0,44 L36,34 L70,58 L96,64 L112,96 L80,112 L0,118Z" fill="#c49a62" />
        <path d="M320,44 L284,50 L252,66 L222,74 L206,98 L250,110 L320,108Z" fill="#b98d55" />
        <g stroke="#8f6a3e" strokeWidth={1} opacity={0.35} fill="none">
          <path d="M6,70 L60,64 M10,92 L84,88 M250,80 L316,74 M226,94 L314,90" />
        </g>
        <path d="M0,118 L80,112 C110,104 150,102 206,98 L250,110 L320,108 L320,200 L0,200Z" fill="#e9cf9c" />
        <path d="M0,176 C70,160 120,136 160,134 C210,132 250,146 320,140" fill="none" stroke="#f6e3bb" strokeWidth={16} strokeLinecap="round" />
        {/* 拉美西斯六世墓入口 */}
        <path d="M178,92 L178,76 L194,76 L194,92Z" fill="#3a2a1a" />
        <path d="M175,76 L197,76" stroke="#7a5a32" strokeWidth={3} />
        {/* 工人小屋遺跡 */}
        <g fill="none" stroke="#a8885a" strokeWidth={2}>
          <rect x={128} y={138} width={16} height={12} />
          <rect x={146} y={136} width={14} height={14} />
          <rect x={160} y={140} width={14} height={11} />
        </g>
        {/* 碎石堆 */}
        <g fill="#cdae78">
          <ellipse cx={222} cy={154} rx={14} ry={7} />
          <ellipse cx={240} cy={152} rx={10} ry={6} />
          <ellipse cx={232} cy={148} rx={8} ry={5} />
        </g>
        {SPOTS.map((x) => {
          const isDug = state.dug.includes(x.id);
          const pulse = hint && x.id === 'huts';
          return (
            <g
              key={x.id}
              role="button"
              tabIndex={isDug || state.found ? -1 : 0}
              aria-label={`挖：${x.label}`}
              aria-disabled={isDug || state.found}
              className={t.spot}
              onClick={() => go(x.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  go(x.id);
                }
              }}
            >
              <circle cx={x.x} cy={x.y} r={18} fill="transparent" />
              {pulse && <circle className={t.pulse} cx={x.x} cy={x.y} r={12} fill="none" stroke="#a8402e" strokeWidth={2} />}
              {x.tomb && isDug ? (
                <g>
                  <rect x={x.x - 11} y={x.y - 8} width={22} height={16} fill="#2b1d10" />
                  {[0, 1, 2, 3].map((i) => (
                    <rect key={i} x={x.x - 11 + i * 3} y={x.y - 8 + i * 4} width={22 - i * 6} height={3} fill="#c7a874" />
                  ))}
                </g>
              ) : isDug ? (
                <ellipse cx={x.x} cy={x.y} rx={11} ry={6} fill="#5a4630" />
              ) : (
                <>
                  <circle className="ring" cx={x.x} cy={x.y} r={10} fill="#fff" fillOpacity={0.9} stroke="#7a5a32" strokeWidth={2} />
                  <text x={x.x} y={x.y + 4} fontSize={11} textAnchor="middle">
                    ⛏
                  </text>
                </>
              )}
              {x.clue && isDug && (
                <g>
                  <circle cx={x.x + 10} cy={x.y - 9} r={6} fill="#f2c14e" stroke="#7a5a1a" />
                  <text x={x.x + 10} y={x.y - 6} fontSize={9} fontWeight={700} textAnchor="middle" fill="#3a2c1c">
                    !
                  </text>
                </g>
              )}
              <text
                x={x.x}
                y={x.y + 21}
                fontSize={9}
                textAnchor="middle"
                fill={isDug ? '#8a7a62' : '#3a2c1c'}
                stroke="#fbf3e0"
                strokeWidth={3}
                paintOrder="stroke"
              >
                {x.label}
              </text>
            </g>
          );
        })}
        <text x={314} y={194} fontSize={8} textAnchor="end" fill="#8a7a62">
          示意
        </text>
      </svg>
      {state.found ? (
        <>
          <p className={p.note}>
            <strong>找到了！</strong>小屋底下露出往下的石階。後人在上面蓋小屋，反而把入口藏了三千年，也躲過了盜墓。
          </p>
          <details className={t.more}>
            <summary>📜 卡特發給卡納馮的電報</summary>
            <p>「終於在山谷有了驚人發現；一座宏偉的墓，封印完好；已重新蓋上，等你來。恭喜。」</p>
          </details>
          <ActivityPhotos label={THEN} ids={[...ACT_PHOTOS.dig]} />
        </>
      ) : (
        <>
          {left === 0 && <p className={styles.how}>錢快用完了……卡納馮勳爵再給最後一季！</p>}
          {spot && (
            <p className={p.note} role="status">
              {spot.clue && <strong>線索！</strong>} {spot.result}
            </p>
          )}
        </>
      )}
    </>
  );
}

/* ───────── 第二幕：燭光 ───────── */

const W = 320;
const H = 200;

function Candle({ seen, onShine }: { seen: string[]; onShine: (x: number, y: number) => void }) {
  const uid = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [light, setLight] = useState({ x: 24, y: 176 });
  const finished = anteDone(seen);

  const move = (x: number, y: number) => {
    const nx = Math.max(0, Math.min(W, x));
    const ny = Math.max(0, Math.min(H, y));
    setLight({ x: nx, y: ny });
    onShine(nx, ny);
  };
  const fromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    move(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = 16;
    const d: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    move(light.x + v[0], light.y + v[1]);
  };

  return (
    <>
      <div className={t.head}>
        <span className={t.date}>1922.11.26</span>
        <span className={t.lamps}>
          看到 {seen.length}/{ANTE.length}
        </span>
      </div>
      {!finished && <p className={styles.how}>門上鑿了個小洞。拖動燭光（或點一下）往黑暗裡照，找出通往下一間的線索。</p>}
      <svg
        ref={ref}
        className={`${t.scene} ${t.dark}`}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`示意：前室，燭光照到 ${seen.length} 樣東西`}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType === 'mouse') fromPointer(e);
        }}
      >
        <defs>
          <radialGradient id={`${uid}glow`}>
            <stop offset="0" stopColor="#000" />
            <stop offset="0.55" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </radialGradient>
          <mask id={`${uid}mask`}>
            <rect width={W} height={H} fill="#fff" />
            {seen.map((id) => {
              const th = ANTE.find((a) => a.id === id)!;
              return <circle key={id} cx={th.x} cy={th.y} r={LIGHT * 0.9} fill="#777" />;
            })}
            <circle cx={light.x} cy={light.y} r={LIGHT * 1.5} fill={`url(#${uid}glow)`} />
          </mask>
        </defs>
        <rect width={W} height={140} fill="#5a4630" />
        <rect y={140} width={W} height={60} fill="#3a2c1c" />
        <AnteScene />
        <rect width={W} height={H} fill="#0b0805" mask={`url(#${uid}mask)`} />
        {ANTE.filter((a) => seen.includes(a.id)).map((a) => (
          <text
            key={a.id}
            className={t.pop}
            x={a.x}
            y={a.id === 'boxes' ? a.y - 22 : a.y + 34}
            fontSize={10}
            textAnchor="middle"
            fill="#fbe9c2"
            stroke="#0b0805"
            strokeWidth={3}
            paintOrder="stroke"
          >
            {a.label}
          </text>
        ))}
        <g transform={`translate(${light.x} ${light.y})`} pointerEvents="none">
          <circle r={10} fill="#f0c95a" opacity={0.25} />
          <rect x={-2.5} y={2} width={5} height={10} rx={1} fill="#f6efe0" />
          <path className={t.flame} d="M0,-9 C4,-4 4,1 0,2 C-4,1 -4,-4 0,-9Z" fill="#ffd36a" stroke="#ff9a2a" strokeWidth={0.8} />
        </g>
        <text x={314} y={194} fontSize={8} textAnchor="end" fill="#8a7a62">
          示意
        </text>
      </svg>
      {finished && (
        <>
          <p className={t.quote}>「看到什麼了嗎？」「看到了，好多奇妙的東西！」</p>
          <p className={p.note}>兩尊雕像中間有一道封住的牆。牆後面，還有房間！</p>
          <ActivityPhotos label={THEN} ids={[...ACT_PHOTOS.candle]} />
        </>
      )}
    </>
  );
}

function AnteScene() {
  return (
    <g>
      {/* 動物頭的金床 */}
      <g>
        <rect x={26} y={98} width={78} height={12} rx={3} fill={GOLD} stroke={GOLD_DARK} />
        <rect x={30} y={110} width={5} height={18} fill={GOLD_DARK} />
        <rect x={96} y={110} width={5} height={18} fill={GOLD_DARK} />
        <path d="M104,98 L112,72 L120,74 L118,98Z" fill={GOLD} stroke={GOLD_DARK} />
        <ellipse cx={116} cy={70} rx={8} ry={6} fill={GOLD_LIGHT} stroke={GOLD_DARK} />
        <path d="M110,64 C106,54 112,50 114,58 M122,64 C126,54 120,50 118,58" stroke={GOLD_DARK} strokeWidth={2} fill="none" />
        <circle cx={118} cy={69} r={1.4} fill="#111" />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={34 + i * 12} cy={104} r={2} fill="#2b1d10" />
        ))}
      </g>
      {/* 拆開的戰車 */}
      <g fill="none" stroke={GOLD} strokeWidth={2.5}>
        {[152, 188].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={58} r={15} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <line key={i} x1={cx} y1={58} x2={cx + 15 * Math.cos((i * Math.PI) / 3)} y2={58 + 15 * Math.sin((i * Math.PI) / 3)} strokeWidth={1.2} />
            ))}
          </g>
        ))}
        <path d="M130,40 L210,36" strokeWidth={4} />
      </g>
      {/* 黃金寶座 */}
      <g stroke={GOLD_DARK}>
        <rect x={126} y={104} width={26} height={26} fill={GOLD} />
        <rect x={130} y={108} width={18} height={18} fill={FAIENCE} />
        <rect x={120} y={128} width={38} height={8} fill={GOLD} />
        <rect x={122} y={136} width={4} height={14} fill={GOLD} />
        <rect x={152} y={136} width={4} height={14} fill={GOLD} />
        <circle cx={124} cy={124} r={4} fill={GOLD_LIGHT} />
        <circle cx={154} cy={124} r={4} fill={GOLD_LIGHT} />
      </g>
      {/* 箱子和食物盒 */}
      <g stroke="#6b5a3a">
        <rect x={160} y={160} width={30} height={20} fill="#e9dcc0" />
        <path d="M160,166 L190,166" stroke={RED} strokeWidth={2} />
        {[176, 196, 214].map((cx, i) => (
          <ellipse key={cx} cx={cx + 8} cy={182 - i * 2} rx={9} ry={6} fill="#f3ecdc" />
        ))}
        <rect x={192} y={148} width={20} height={12} fill="#c7a874" />
      </g>
      {/* 守門雕像與封住的牆 */}
      <rect x={244} y={56} width={22} height={74} fill="#cbb894" stroke="#8a7458" />
      {[70, 86, 102, 118].map((y) => (
        <ellipse key={y} cx={255} cy={y} rx={5} ry={3} fill="#9b6a42" />
      ))}
      <Guardian x={230} />
      <Guardian x={280} />
    </g>
  );
}

function Guardian({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x} cy={64} rx={7} ry={8} fill="#1a1410" stroke="#6b5640" />
      <path d={`M${x - 9},62 L${x - 7},54 L${x + 7},54 L${x + 9},62 L${x + 8},74 L${x - 8},74Z`} fill={GOLD} />
      <rect x={x - 8} y={72} width={16} height={22} fill="#1a1410" stroke="#6b5640" />
      <path d={`M${x - 8},94 L${x + 8},94 L${x + 10},110 L${x - 10},110Z`} fill={GOLD} />
      <rect x={x - 7} y={110} width={5} height={22} fill="#1a1410" stroke="#6b5640" />
      <rect x={x + 2} y={110} width={5} height={22} fill="#1a1410" stroke="#6b5640" />
      <line x1={x + 11} y1={60} x2={x + 11} y2={134} stroke={GOLD} strokeWidth={2} />
      <circle cx={x - 2} cy={63} r={1.2} fill="#fff" />
      <circle cx={x + 3} cy={63} r={1.2} fill="#fff" />
    </g>
  );
}

/* ───────── 第三幕：開棺 ───────── */

function Chamber({ opened, onOpen }: { opened: number; onOpen: () => void }) {
  const layer = LAYERS[opened];
  const last = opened === LAYERS.length - 1;
  return (
    <>
      <div className={t.head}>
        <span className={t.date}>{layer.date}</span>
        <span className={t.depth} aria-label={`第 ${opened + 1}/${LAYERS.length} 層`}>
          {LAYERS.map((l, i) => (
            <span key={l.id} className={i < opened ? t.past : i === opened ? t.now : undefined} />
          ))}
        </span>
      </div>
      <svg
        className={`${t.scene} ${last ? '' : t.tap}`}
        style={{ background: '#1b140c' }}
        viewBox="0 0 320 200"
        role="img"
        aria-label={`示意：${layer.label}`}
        onClick={last ? undefined : onOpen}
      >
        <g key={layer.id} className={t.reveal}>
          <LayerArt layer={layer} index={opened} />
        </g>
        <text x={314} y={194} fontSize={8} textAnchor="end" fill="#8a7a62">
          示意
        </text>
      </svg>
      <p className={p.note}>
        <strong>{layer.label}</strong> {layer.text}
      </p>
      <ActivityPhotos key={layer.kind} label={THEN} ids={LAYER_PHOTOS[layer.kind]} />
    </>
  );
}

function LayerArt({ layer, index }: { layer: Layer; index: number }) {
  switch (layer.kind) {
    case 'wall':
      return (
        <g>
          <rect x={70} y={14} width={180} height={186} fill="#cbb894" stroke="#8a7458" />
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => <ellipse key={`${r}-${c}`} cx={96 + c * 42} cy={40 + r * 34} rx={11} ry={7} fill="#9b6a42" opacity={0.85} />),
          )}
          <g transform="translate(-196 40)">
            <Guardian x={240} />
          </g>
          <g transform="translate(46 40)">
            <Guardian x={240} />
          </g>
        </g>
      );
    case 'shrine':
      return <Shrines n={index} />;
    case 'sarcophagus':
      return (
        <g>
          <ShrineGhosts count={4} />
          <rect x={54} y={46} width={212} height={128} rx={4} fill="#c9a46a" stroke="#7a5a32" strokeWidth={2} />
          <rect x={64} y={56} width={192} height={108} fill="none" stroke="#9b7a46" strokeWidth={1.5} />
          {[
            [64, 56, 1, 1],
            [256, 56, -1, 1],
            [64, 164, 1, -1],
            [256, 164, -1, -1],
          ].map(([x, y, sx, sy]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
              <circle cx={10} cy={10} r={6} fill="#7a5a32" />
              <path d="M14,12 C40,8 60,14 80,22 M14,16 C40,16 56,22 70,30 M12,18 C12,40 18,54 26,64 M16,18 C22,36 30,46 38,54" stroke={BLUE} strokeWidth={3} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <text x={160} y={114} fontSize={11} textAnchor="middle" fill="#5a4630">
            石英岩
          </text>
        </g>
      );
    case 'coffin': {
      const n = index - 6;
      return <Coffins n={n} />;
    }
    case 'mask':
      return <Mask />;
  }
}

function ShrineGhosts({ count }: { count: number }) {
  return (
    <g fill="none" stroke={GOLD} strokeDasharray="4 3" opacity={0.35}>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={6 + i * 8} y={6 + i * 6} width={308 - i * 16} height={188 - i * 12} rx={3} />
      ))}
    </g>
  );
}

/** Front view of nested gilded shrines; `n` (1–4) is the one currently closed in front of you. */
function Shrines({ n }: { n: number }) {
  const w = 250 - (n - 1) * 44;
  const h = 172 - (n - 1) * 26;
  const x = 160 - w / 2;
  const y = 194 - h;
  return (
    <g>
      <ShrineGhosts count={n - 1} />
      <rect x={x} y={y + 14} width={w} height={h - 14} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
      <rect x={x + 6} y={y + 20} width={w - 12} height={h - 26} fill="none" stroke={FAIENCE} strokeWidth={4} strokeDasharray="10 4" />
      <path d={`M${x - 6},${y + 14} L${x + 4},${y} L${x + w - 4},${y} L${x + w + 6},${y + 14}Z`} fill="#c08f2a" stroke={GOLD_DARK} />
      {Array.from({ length: Math.floor(w / 10) }, (_, i) => (
        <rect key={i} x={x + 6 + i * 10} y={y + 3} width={5} height={8} fill={i % 2 ? FAIENCE : RED} />
      ))}
      {/* 雙開門 */}
      <rect x={160 - w * 0.24} y={y + 30} width={w * 0.24} height={h - 34} fill={GOLD_LIGHT} stroke={GOLD_DARK} />
      <rect x={160} y={y + 30} width={w * 0.24} height={h - 34} fill={GOLD_LIGHT} stroke={GOLD_DARK} />
      <circle cx={154} cy={y + 30 + (h - 34) / 2} r={3} fill={GOLD_DARK} />
      <circle cx={166} cy={y + 30 + (h - 34) / 2} r={3} fill={GOLD_DARK} />
      {/* 門上的符號 */}
      {[-1, 1].map((s) => (
        <g key={s} stroke={BLUE} strokeWidth={2} fill="none">
          <circle cx={160 + s * w * 0.12} cy={y + 48} r={5} />
          <path d={`M${160 + s * w * 0.12},${y + 53} L${160 + s * w * 0.12},${y + 72} M${160 + s * w * 0.12 - 6},${y + 58} L${160 + s * w * 0.12 + 6},${y + 58}`} />
        </g>
      ))}
      {n === 2 && (
        <g opacity={0.82}>
          <path d={`M${x - 4},${y + 8} L${x + w + 4},${y + 8} L${x + w + 8},${y + h} L${x - 8},${y + h}Z`} fill="#6b5640" />
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={x + w * (0.08 + (i % 8) * 0.12 + (Math.floor(i / 8) % 2) * 0.06)} cy={y + 24 + Math.floor(i / 8) * ((h - 36) / 5)} r={2.5} fill={GOLD_LIGHT} />
          ))}
        </g>
      )}
      {n === 2 && (
        <g>
          <path d="M150,130 C155,124 165,136 170,130" stroke="#d9c7a0" strokeWidth={2} fill="none" />
          <ellipse cx={160} cy={132} rx={7} ry={5} fill="#9b6a42" stroke="#5a4630" />
        </g>
      )}
    </g>
  );
}

function coffinPath(cx: number, y0: number, L: number, W: number) {
  const hw = W * 0.33;
  const sw = W / 2;
  const fw = W * 0.22;
  return `M${cx},${y0} C${cx + hw * 1.3},${y0} ${cx + hw},${y0 + L * 0.14} ${cx + sw},${y0 + L * 0.24} C${cx + sw},${y0 + L * 0.5} ${cx + fw * 1.2},${y0 + L * 0.8} ${cx + fw},${y0 + L * 0.92} C${cx + fw},${y0 + L} ${cx - fw},${y0 + L} ${cx - fw},${y0 + L * 0.92} C${cx - fw * 1.2},${y0 + L * 0.8} ${cx - sw},${y0 + L * 0.5} ${cx - sw},${y0 + L * 0.24} C${cx - hw},${y0 + L * 0.14} ${cx - hw * 1.3},${y0} ${cx},${y0}Z`;
}

const COFFINS = [
  { L: 184, W: 92, body: GOLD, face: GOLD_LIGHT, feather: GOLD_DARK },
  { L: 164, W: 80, body: GOLD, face: GOLD_LIGHT, feather: BLUE },
  { L: 146, W: 70, body: GOLD_LIGHT, face: '#f7d977', feather: '#b88b2a' },
];

/** Top view of the anthropoid coffins; `n` (0–2) is the one in front of you, outer ones shown as ghosts. */
function Coffins({ n }: { n: number }) {
  const c = COFFINS[n];
  const cx = 160;
  const y0 = 100 - c.L / 2;
  const sw = c.W / 2;
  const armY = y0 + c.L * 0.36;
  return (
    <g>
      <rect x={54} y={8} width={212} height={184} rx={4} fill="none" stroke="#c9a46a" strokeDasharray="4 3" opacity={0.4} />
      {COFFINS.slice(0, n).map((o, i) => (
        <path key={i} d={coffinPath(cx, 100 - o.L / 2, o.L, o.W)} fill="none" stroke={GOLD} strokeDasharray="4 3" opacity={0.4} />
      ))}
      <path d={coffinPath(cx, y0, c.L, c.W)} fill={c.body} stroke={GOLD_DARK} strokeWidth={2} />
      {n === 2 && <path d={coffinPath(cx, y0, c.L, c.W)} fill="#fff" opacity={0.12} />}
      {/* 頭巾條紋 */}
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={`M${cx - c.W * 0.3 + i * 1.5},${y0 + c.L * (0.06 + i * 0.035)} L${cx - sw * 0.92},${y0 + c.L * (0.2 + i * 0.03)} M${cx + c.W * 0.3 - i * 1.5},${y0 + c.L * (0.06 + i * 0.035)} L${cx + sw * 0.92},${y0 + c.L * (0.2 + i * 0.03)}`}
          stroke={BLUE}
          strokeWidth={2}
        />
      ))}
      <ellipse cx={cx} cy={y0 + c.L * 0.12} rx={c.W * 0.2} ry={c.L * 0.07} fill={c.face} stroke={GOLD_DARK} />
      <path d={`M${cx - 4},${y0 + c.L * 0.11} h3 M${cx + 1},${y0 + c.L * 0.11} h3`} stroke="#111" strokeWidth={1.5} />
      <rect x={cx - 2.5} y={y0 + c.L * 0.19} width={5} height={c.L * 0.06} rx={2} fill={BLUE} />
      {/* 交叉的雙手、權杖與連枷 */}
      <path d={`M${cx - sw * 0.75},${armY - 8} L${cx + sw * 0.75},${armY + 8} M${cx + sw * 0.75},${armY - 8} L${cx - sw * 0.75},${armY + 8}`} stroke={GOLD_DARK} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${cx - 6},${armY - 22} C${cx - 14},${armY - 24} ${cx - 14},${armY - 14} ${cx - 8},${armY - 14} L${cx + 4},${armY + 10}`} stroke={BLUE} strokeWidth={3} fill="none" />
      <path d={`M${cx + 6},${armY - 20} L${cx - 2},${armY + 10} M${cx + 6},${armY - 20} l6,-6 M${cx + 6},${armY - 20} l8,-2`} stroke={RED} strokeWidth={2.5} fill="none" />
      {/* 羽毛紋 */}
      {Array.from({ length: 7 }, (_, i) => {
        const y = armY + 18 + i * (c.L * 0.065);
        const w = sw * (0.8 - i * 0.06);
        return <path key={i} d={`M${cx - w},${y} L${cx},${y + 6} L${cx + w},${y}`} stroke={n === 1 && i % 2 ? RED : c.feather} strokeWidth={2} fill="none" />;
      })}
    </g>
  );
}

function Mask() {
  const uid = useId();
  return (
    <g>
      <defs>
        <pattern id={`${uid}stripe`} width={8} height={8} patternUnits="userSpaceOnUse">
          <rect width={8} height={4} fill="#e2b53b" />
          <rect y={4} width={8} height={4} fill={BLUE} />
        </pattern>
        <radialGradient id={`${uid}face`} cx="0.45" cy="0.4">
          <stop offset="0" stopColor="#fbe08a" />
          <stop offset="1" stopColor="#d9a733" />
        </radialGradient>
      </defs>
      <rect x={40} y={4} width={240} height={192} rx={6} fill="none" stroke={GOLD} strokeDasharray="4 3" opacity={0.25} />
      {/* 頭巾 */}
      <path d="M160,12 C112,12 98,40 98,70 L82,150 L112,200 L208,200 L238,150 L222,70 C222,40 208,12 160,12Z" fill={`url(#${uid}stripe)`} stroke={GOLD_DARK} />
      {/* 寬領圈 */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${104 - i * 4},${160 + i * 2} C${130},${188 + i * 4} ${190},${188 + i * 4} ${216 + i * 4},${160 + i * 2}`} stroke={[FAIENCE, GOLD, RED, BLUE][i]} strokeWidth={5} fill="none" />
      ))}
      {/* 臉 */}
      <path d="M124,56 C124,40 196,40 196,56 L196,100 C196,138 178,154 160,154 C142,154 124,138 124,100Z" fill={`url(#${uid}face)`} stroke={GOLD_DARK} />
      <path d="M118,80 C114,76 114,96 122,98 M202,80 C206,76 206,96 198,98" fill="#e2b53b" stroke={GOLD_DARK} />
      {/* 眉、眼 */}
      <path d="M132,76 C140,70 150,70 156,74 M164,74 C170,70 180,70 188,76" stroke={BLUE} strokeWidth={3} fill="none" strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${160 + s * 6},86 C${160 + s * 12},80 ${160 + s * 22},80 ${160 + s * 28},87 C${160 + s * 22},91 ${160 + s * 12},91 ${160 + s * 6},86Z`} fill="#fbf6ea" stroke={BLUE} strokeWidth={2} />
          <circle cx={160 + s * 17} cy={86} r={3.2} fill="#1a1410" />
          <path d={`M${160 + s * 28},87 L${160 + s * 36},86`} stroke={BLUE} strokeWidth={2} />
        </g>
      ))}
      <path d="M160,90 L156,112 C158,116 162,116 164,112Z" fill="#e8bd48" stroke={GOLD_DARK} strokeWidth={0.8} />
      <path d="M150,126 C156,130 164,130 170,126" stroke="#9b6a1a" strokeWidth={2} fill="none" />
      {/* 額上的禿鷹與眼鏡蛇 */}
      <path d="M152,46 C150,38 156,34 158,40 L158,48Z" fill={GOLD} stroke={GOLD_DARK} />
      <path d="M164,48 C162,36 170,34 170,42 C168,44 166,44 166,48Z" fill={FAIENCE} stroke={GOLD_DARK} />
      {/* 假鬍子 */}
      <rect x={153} y={152} width={14} height={34} rx={6} fill={BLUE} stroke={GOLD_DARK} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M154,${158 + i * 6} L166,${155 + i * 6}`} stroke="#e2b53b" strokeWidth={1.5} />
      ))}
    </g>
  );
}
