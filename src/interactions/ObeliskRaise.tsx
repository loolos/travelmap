import { useState, type ReactNode } from 'react';
import { OutLink } from '../app/OutLink';
import { markActivityDone } from '../progress/store';
import styles from './Lab.module.css';
import p from './Pyramid.module.css';

/**
 * 方尖碑怎麼立起來：亞斯文採石 → 船運 → 拉上坡道 → 放沙下沉 → 拉直 → 一對變一支（巴黎）。
 * 全部是示意圖；豎立的方法沒有古代紀錄，標「學說」。
 */
const STAGES = ['採石', '船運', '上坡道', '放沙', '拉直', '去巴黎'] as const;

const SKY = '#cfe7f2';
const SAND = '#e9cf9c';
const EARTH = '#c7a874';
const EARTH_DARK = '#a8885a';
const GRANITE = '#c98a7a';
const GRANITE_DARK = '#9a5e52';
const STONE = '#d9c3a0';

export function ObeliskRaise({ activityId }: { activityId: string }) {
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState<boolean[]>(() => STAGES.map(() => false));
  const [explained, setExplained] = useState(false);
  const complete = (i: number) => setDone((d) => d.map((v, j) => (j === i ? true : v)));
  const reached = (i: number) => i === 0 || done[i - 1];
  const last = stage === STAGES.length - 1;

  return (
    <div className={styles.lab}>
      <p className={styles.question}>幾百噸的整塊花崗岩，怎麼立起來？</p>
      <ol className={p.steps} aria-label="步驟">
        {STAGES.map((t, i) => (
          <li key={t}>
            <button
              type="button"
              aria-current={stage === i ? 'step' : undefined}
              className={`${p.step} ${stage === i ? p.on : ''} ${done[i] ? p.done : ''}`}
              disabled={!reached(i)}
              onClick={() => setStage(i)}
            >
              <span>{done[i] ? '✓' : i + 1}</span>
              {t}
            </button>
          </li>
        ))}
      </ol>

      {stage === 0 && <Quarry onDone={() => complete(0)} done={done[0]} />}
      {stage === 1 && <Barge onDone={() => complete(1)} done={done[1]} />}
      {stage === 2 && <Haul onDone={() => complete(2)} done={done[2]} />}
      {stage === 3 && <Sand onDone={() => complete(3)} done={done[3]} />}
      {stage === 4 && <Upright onDone={() => complete(4)} done={done[4]} />}
      {stage === 5 && <Paris onDone={() => complete(5)} done={done[5]} />}

      <p className={styles.how}>示意圖</p>

      <div className={styles.actions}>
        {!last && (
          <button type="button" className={styles.primary} disabled={!done[stage]} onClick={() => setStage(stage + 1)}>
            下一步：{STAGES[stage + 1]} →
          </button>
        )}
        {last && done[stage] && !explained && (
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
            方尖碑是一整塊石頭，頂端是小金字塔形的碑尖，原本可能包著金銀，象徵太陽光。它們常成對立在神殿塔門前，
            路克索神殿這一對是拉美西斯二世立的。
          </p>
          <p>
            <span className={styles.tag}>證據等級</span> 採石有實物：<OutLink to="/place/aswan">亞斯文</OutLink>
            的「未完成方尖碑」還躺在採石場，旁邊有敲擊的痕跡和石球；船運有哈特謝普蘇特神殿的浮雕。
            但怎麼豎起來，古埃及人沒有留下紀錄，沙坑和坡道是現代學者的「學說」，也有人認為用的是木架和槓桿。
          </p>
          <p>
            現場看：剩下那座方尖碑的底座四面刻著狒狒，舉手迎接日出。到
            <OutLink to="/place/karnak">卡納克神殿</OutLink>可以看到埃及現存最高、約 30 公尺的女王方尖碑。
          </p>
        </div>
      )}
    </div>
  );
}

function Note({ children, theory }: { children: ReactNode; theory?: boolean }) {
  return (
    <p className={p.note}>
      {theory && <span className={styles.tag}>學說</span>} {children}
    </p>
  );
}

/** Obelisk drawn lying along -x from its base at (0,0): shaft tapers, pyramidion at the tip. */
function ObeliskShape({ len = 100 }: { len?: number }) {
  const tip = len * 0.1;
  return (
    <g>
      <polygon
        points={`0,-7 ${-(len - tip)},-4.5 ${-len},0 ${-(len - tip)},4.5 0,7`}
        fill={GRANITE}
        stroke={GRANITE_DARK}
      />
      <polygon points={`${-(len - tip)},-4.5 ${-len},0 ${-(len - tip)},4.5`} fill="#e7c24a" stroke="#b8922a" />
    </g>
  );
}

/* ---------- 1. 採石 ---------- */
function Quarry({ onDone, done }: { onDone: () => void; done: boolean }) {
  const MAX = 4;
  const [n, setN] = useState(done ? MAX : 0);
  const depth = (n / MAX) * 34;
  const balls = [70, 120, 170, 220, 260];
  return (
    <>
      <p className={styles.how}>沒有鐵器，在亞斯文的花崗岩上敲出一條溝。</p>
      <svg className={styles.chart} viewBox="0 0 320 190" role="img" aria-label={`敲出溝槽 ${n} / ${MAX}`}>
        <rect width={320} height={190} fill={SKY} />
        <rect y={90} width={320} height={100} fill={GRANITE_DARK} />
        <rect y={90} width={320} height={100} fill={GRANITE} opacity={0.55} />
        {/* the obelisk-to-be, outlined in the bedrock */}
        <polygon points="40,96 262,100 286,108 262,116 40,120" fill={GRANITE} stroke="#5a3a32" strokeDasharray={n >= MAX ? undefined : '4 3'} />
        {/* trenches either side */}
        <rect x={30} y={90} width={10} height={depth} fill="#4a2e28" />
        <rect x={290} y={90} width={10} height={depth} fill="#4a2e28" />
        <rect x={40} y={90} width={250} height={Math.min(depth, 6)} fill="#4a2e28" opacity={0.6} />
        {n > 0 &&
          balls.map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={86 - ((n + i) % 2) * 6} r={5} fill="#3d3d3d" />
              <circle cx={x - 6} cy={74} r={4} fill="#7a5a3a" />
              <line x1={x - 6} y1={78} x2={x - 6} y2={90} stroke="#7a5a3a" strokeWidth={3} />
            </g>
          ))}
        <text x={8} y={18} fontSize={12} fill="#1f4e79">
          {n >= MAX ? '溝敲好了，再從底下掏空' : '用堅硬的輝綠岩石球敲打'}
        </text>
      </svg>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          disabled={n >= MAX}
          onClick={() => {
            const v = n + 1;
            setN(v);
            if (v >= MAX) onDone();
          }}
        >
          {n >= MAX ? '敲好了' : `敲打（${n}/${MAX}）`}
        </button>
      </div>
      {n >= MAX && (
        <Note>
          工人用比花崗岩更硬的輝綠岩石球一下下敲，把整塊碑從岩床上分離出來。哈特謝普蘇特的方尖碑銘文說，從採石到完成只花了 7 個月。
          亞斯文那座「未完成方尖碑」約 42 公尺，因為裂開被放棄，至今還躺在原地。
        </Note>
      )}
    </>
  );
}

/* ---------- 2. 船運 ---------- */
function Barge({ onDone, done }: { onDone: () => void; done: boolean }) {
  const [t, setT] = useState(done ? 100 : 0);
  const x = 40 + (t / 100) * 200;
  const arrived = t >= 100;
  return (
    <>
      <p className={styles.how}>趁尼羅河氾濫、水位最高時，順流往北運。</p>
      <svg className={styles.chart} viewBox="0 0 320 190" role="img" aria-label={`航程 ${t}%`}>
        <rect width={320} height={190} fill={SAND} />
        <path d="M0,80 C60,70 120,96 180,84 S280,74 320,86 L320,140 C260,130 200,150 140,138 S40,128 0,140 Z" fill="#3f8fa6" />
        <text x={10} y={64} fontSize={11} fill="#5a4630">
          亞斯文（上游）
        </text>
        <text x={310} y={64} fontSize={11} textAnchor="end" fill="#5a4630">
          路克索 →
        </text>
        {/* towing boats */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line x1={x + 70} y1={110} x2={x + 90 + i * 16} y2={98 + i * 12} stroke="#5a4630" strokeWidth={0.8} />
            <path d={`M${x + 84 + i * 16},${98 + i * 12} h14 l-3,4 h-8 Z`} fill="#8a6a3a" />
          </g>
        ))}
        {/* barge with the obelisk on deck */}
        <path d={`M${x - 10},108 h84 l-10,10 h-64 Z`} fill="#8a6a3a" stroke="#5a4630" />
        <g transform={`translate(${x + 64} 103)`}>
          <ObeliskShape len={72} />
        </g>
      </svg>
      <label className={styles.slider}>
        <span>航程</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={t}
          aria-label="航程"
          onChange={(e) => {
            const v = +e.target.value;
            setT(v);
            if (v >= 100 && !done) onDone();
          }}
        />
        <output>{arrived ? '到了' : `${Math.round((t / 100) * 200)} 公里`}</output>
      </label>
      {(arrived || done) && (
        <Note>
          亞斯文到路克索約 200 公里。哈特謝普蘇特神殿的浮雕畫著兩座方尖碑放在同一艘大駁船上，由好幾排划槳船拖著走。
          先把碑拉上停在乾地的船，等洪水把船浮起來，是可能的做法之一。
        </Note>
      )}
    </>
  );
}

/* ---------- 3–5 share one scene: ramp + sand pit + pedestal ---------- */
const PIVOT = { x: 150, y: 100 };
const OVERHANG = 30;
const FINAL_DEG = 58;
const LEN = 100;

function baseAt(deg: number) {
  const r = (deg * Math.PI) / 180;
  return { x: PIVOT.x + OVERHANG * Math.cos(r), y: PIVOT.y + OVERHANG * Math.sin(r) };
}
const PEDESTAL = baseAt(FINAL_DEG);

function PitScene({
  deg,
  base,
  sandTop,
  children,
  label,
}: {
  deg: number;
  base: { x: number; y: number };
  sandTop: number;
  children?: ReactNode;
  label: string;
}) {
  return (
    <svg className={styles.chart} viewBox="0 0 320 190" role="img" aria-label={label}>
      <rect width={320} height={190} fill={SKY} />
      <rect y={170} width={320} height={20} fill={SAND} />
      {/* ramp of mud brick and earth */}
      <polygon points={`0,170 0,150 40,${PIVOT.y} ${PIVOT.x},${PIVOT.y} ${PIVOT.x},170`} fill={EARTH} stroke={EARTH_DARK} />
      {/* pit walls */}
      <rect x={PIVOT.x} y={PIVOT.y} width={50} height={70} fill="#efe2c4" stroke={EARTH_DARK} />
      <rect x={200} y={PIVOT.y} width={22} height={70} fill={EARTH} stroke={EARTH_DARK} />
      {/* sand inside the pit */}
      {sandTop < 170 && <rect x={PIVOT.x + 1} y={sandTop} width={48} height={170 - sandTop} fill={SAND} stroke="#d6b77a" />}
      {/* pedestal */}
      <rect x={PEDESTAL.x - 12} y={PEDESTAL.y + 7} width={30} height={170 - PEDESTAL.y - 7} fill={STONE} stroke="#9c7748" />
      <g transform={`translate(${base.x} ${base.y + 7}) rotate(${deg}) translate(0 -7)`}>
        <ObeliskShape len={LEN} />
      </g>
      {children}
      <text x={8} y={18} fontSize={12} fill="#1f4e79">
        {label}
      </text>
    </svg>
  );
}

/* ---------- 3. 上坡道 ---------- */
function Haul({ onDone, done }: { onDone: () => void; done: boolean }) {
  const MAX = 4;
  const [n, setN] = useState(done ? MAX : 0);
  const end = baseAt(0).x;
  const bx = end - 80 + (n / MAX) * 80;
  return (
    <>
      <p className={styles.how}>碑放在木橇上，沿土坡道拉到沙坑邊。</p>
      <PitScene deg={0} base={{ x: bx, y: PIVOT.y - 6 }} sandTop={PIVOT.y} label={n >= MAX ? '碑尾懸在沙坑上' : '拉上坡道'}>
        {/* sled */}
        <rect x={bx - LEN + 4} y={PIVOT.y - 6} width={LEN - 8} height={5} fill="#8a6a3a" />
        {/* rope team pulling toward the right is blocked by the pit, so they pull from the far bank */}
        <line x1={bx} y1={PIVOT.y - 10} x2={300} y2={PIVOT.y - 10} stroke="#5a4630" strokeWidth={1} />
        {[244, 262, 280, 298].map((x) => (
          <g key={x}>
            <circle cx={x} cy={PIVOT.y - 22} r={4} fill="#7a5a3a" />
            <line x1={x} y1={PIVOT.y - 18} x2={x - 4} y2={PIVOT.y} stroke="#7a5a3a" strokeWidth={3} />
          </g>
        ))}
        {n > 0 && n < MAX && (
          <path d={`M${bx + 4},${PIVOT.y - 4} q6,6 10,6`} fill="none" stroke="#3f8fa6" strokeWidth={2} />
        )}
      </PitScene>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          disabled={n >= MAX}
          onClick={() => {
            const v = n + 1;
            setN(v);
            if (v >= MAX) onDone();
          }}
        >
          {n >= MAX ? '到沙坑邊了' : `拉（${n}/${MAX}）`}
        </button>
      </div>
      {n >= MAX && (
        <Note theory>
          坡道頂端旁邊挖一個坑，坑裡填滿沙，底部預先放好底座。碑的尾端先推出去，懸在沙上。
          壁畫裡拉大石像時，有人在木橇前潑水，讓沙子變硬、比較好拉。
        </Note>
      )}
    </>
  );
}

/* ---------- 4. 放沙 ---------- */
function Sand({ onDone, done }: { onDone: () => void; done: boolean }) {
  const [s, setS] = useState(done ? 100 : 0);
  const deg = (s / 100) * FINAL_DEG;
  const base = baseAt(deg);
  const ok = s >= 100;
  return (
    <>
      <p className={styles.how}>從坑底的小洞把沙一點點掏出來。</p>
      <PitScene deg={deg} base={base} sandTop={base.y + 14} label={ok ? '碑腳落在底座上' : '沙越少，碑越斜'}>
        {s > 0 && !ok && (
          <path d={`M${PIVOT.x + 25},170 q-4,8 -14,10 M${PIVOT.x + 25},170 q4,8 14,10`} fill="none" stroke="#d6b77a" strokeWidth={3} />
        )}
      </PitScene>
      <label className={styles.slider}>
        <span>放沙</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={s}
          aria-label="放沙"
          onChange={(e) => {
            const v = +e.target.value;
            setS(v);
            if (v >= 100 && !done) onDone();
          }}
        />
        <output>{ok ? '落定' : `${Math.round(deg)}°`}</output>
      </label>
      {(ok || done) && (
        <Note theory>
          沙子像緩衝墊，讓幾百噸的碑慢慢傾斜、滑進底座上的一道淺槽，而不是重重摔下。
          這是英國學者恩格爾巴赫（Engelbach）根據亞斯文採石場和底座痕跡提出的做法。
        </Note>
      )}
    </>
  );
}

/* ---------- 5. 拉直 ---------- */
function Upright({ onDone, done }: { onDone: () => void; done: boolean }) {
  const [d, setD] = useState(done ? 90 : FINAL_DEG);
  const ok = d >= 90;
  const r = (d * Math.PI) / 180;
  const top = { x: PEDESTAL.x - (LEN - 20) * Math.cos(r), y: PEDESTAL.y - (LEN - 20) * Math.sin(r) };
  return (
    <>
      <p className={styles.how}>碑腳卡在槽裡，用繩子把它拉直。</p>
      <PitScene deg={d} base={PEDESTAL} sandTop={170} label={ok ? '立起來了' : '一群人一起拉'}>
        <line x1={top.x} y1={top.y} x2={300} y2={44} stroke="#5a4630" strokeWidth={1.2} />
        <line x1={top.x} y1={top.y} x2={300} y2={60} stroke="#5a4630" strokeWidth={1.2} />
        {[262, 280, 298].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={36 + i * 2} r={4} fill="#7a5a3a" />
            <line x1={x} y1={40 + i * 2} x2={x + 4} y2={60 + i * 2} stroke="#7a5a3a" strokeWidth={3} />
          </g>
        ))}
        {ok && <text x={PEDESTAL.x + 22} y={60} fontSize={11} fill="#5a4630">約 25 公尺</text>}
      </PitScene>
      <label className={styles.slider}>
        <span>拉繩</span>
        <input
          type="range"
          min={FINAL_DEG}
          max={90}
          step={1}
          value={d}
          aria-label="拉繩"
          onChange={(e) => {
            const v = +e.target.value;
            setD(v);
            if (v >= 90 && !done) onDone();
          }}
        />
        <output>{ok ? '直了' : `${Math.round(d)}°`}</output>
      </label>
      {(ok || done) && (
        <Note theory>
          最後一段要拉，也要在另一邊拉住，免得拉過頭倒下。立好後再把坡道和坑填平、移走。
          1999 年一個美國電視節目用類似方法，實際立起了一座約 25 噸的方尖碑。
        </Note>
      )}
    </>
  );
}

/* ---------- 6. 一對變一支 ---------- */
function Paris({ onDone, done }: { onDone: () => void; done: boolean }) {
  const [gone, setGone] = useState(done);
  const pair = [
    { x: 92, h: 120 },
    { x: 228, h: 108 },
  ];
  return (
    <>
      <p className={styles.how}>路克索神殿門口原本有一對，現在只剩一座。</p>
      <svg className={styles.chart} viewBox="0 0 320 190" role="img" aria-label={gone ? '右邊只剩底座' : '一對方尖碑'}>
        <rect width={320} height={190} fill={SKY} />
        <rect y={170} width={320} height={20} fill={SAND} />
        {/* pylon */}
        <polygon points="40,170 60,70 140,70 150,170" fill="#e6d3ad" stroke="#b99a66" />
        <polygon points="170,170 180,70 260,70 280,170" fill="#e6d3ad" stroke="#b99a66" />
        <rect x={150} y={110} width={20} height={60} fill="#7a5a3a" />
        {pair.map((o, i) => {
          const away = i === 1 && gone;
          return (
            <g key={o.x}>
              <rect x={o.x - 9} y={160} width={18} height={10} fill={STONE} stroke="#9c7748" />
              {!away && (
                <polygon
                  points={`${o.x - 5},160 ${o.x - 3.5},${170 - o.h} ${o.x},${170 - o.h - 8} ${o.x + 3.5},${170 - o.h} ${o.x + 5},160`}
                  fill={GRANITE}
                  stroke={GRANITE_DARK}
                />
              )}
            </g>
          );
        })}
        {gone && (
          <>
            <text x={312} y={40} fontSize={12} textAnchor="end" fill="#a33b2f">
              → 巴黎協和廣場
            </text>
            <text x={228} y={154} fontSize={10} textAnchor="middle" fill="#5a4630">
              空底座
            </text>
          </>
        )}
      </svg>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          disabled={gone}
          onClick={() => {
            setGone(true);
            onDone();
          }}
        >
          {gone ? '1836 年立在巴黎' : '1830 年代：送一座去法國'}
        </button>
      </div>
      {gone && (
        <Note>
          埃及統治者穆罕默德・阿里把右邊那座送給法國，約 23 公尺、230 噸。法國人造了專用船把它運走，1836 年在協和廣場立起來，
          用的也是坡道、繩索和絞盤。1998 年巴黎替它加上了金色碑尖。法國的回禮是一座鐘，掛在
          <OutLink to="/place/muhammad-ali-mosque">穆罕默德・阿里清真寺</OutLink>的鐘樓。
        </Note>
      )}
    </>
  );
}
