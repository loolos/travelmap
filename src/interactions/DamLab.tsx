import { useEffect, useState } from 'react';
import { OutLink } from '../app/OutLink';
import {
  CAPACITY,
  DEAD,
  NEED_TOTAL,
  RELEASE_MAX,
  RELEASE_MIN,
  season,
  simulateDam,
  YEARS,
  type DamResult,
  type Month,
  type Status,
} from '../games/dam';
import { markActivityDone } from '../progress/store';
import styles from './Lab.module.css';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const STEP_MS = 650;
const LAST = YEARS.length * 12 - 1;

const STATUS: Record<Status, { color: string; text: string }> = {
  flood: { color: '#2b6f8c', text: '🌊 氾濫：河水漫進田裡，留下淤泥，也可能沖毀村莊' },
  low: { color: '#e0a13a', text: '🏜️ 枯水：河水很少，田地缺水' },
  normal: { color: '#3f8fa6', text: '河水普通' },
  steady: { color: '#3f8fa6', text: '✅ 照需要放水，田和城市都有水用' },
  short: { color: '#e0a13a', text: '⚠️ 放太少：下游不夠用' },
  empty: { color: '#c0503f', text: '🚱 湖水見底，放不出水了！' },
  waste: { color: '#8fbccb', text: '💧 放太多：用不完的水流進地中海' },
  spill: { color: '#c0503f', text: '🌊 湖滿了，只能溢流到下游' },
};

const VERDICT: Record<DamResult['verdict'], { title: string; text: string; bad: boolean }> = {
  ok: { title: '平穩度過', text: '三年乾旱，靠湖裡存的水撐過去。', bad: false },
  empty: { title: '湖水用光', text: '前面放太多，乾旱年湖水見底。', bad: true },
  short: { title: '下游缺水', text: '湖裡有水，卻每年放得比需要少。', bad: true },
  waste: { title: '有點浪費', text: '撐過去了，但很多水白白流進海裡。', bad: true },
  natural: { title: '靠天吃飯', text: '夏天氾濫、春天枯水；乾旱年洪水小，田淹不到。', bad: true },
};

const monthLabel = (m: Month) => `第 ${m.year + 1} 年・${m.month + 1} 月`;

/** Side-view sketch: river → Lake Nasser → dam → downstream channel and fields. */
function Scene({ m, dam }: { m: Month; dam: boolean }) {
  // Lake bed: left bank top (0,40)-(30,40), slope down to (70,145), floor to (190,150).
  const bedX = (y: number) => 30 + ((y - 40) / 105) * 40;
  const lakeY = 150 - (m.storage / CAPACITY) * 95;
  const deadY = 150 - (DEAD / CAPACITY) * 95;
  // Without a dam the valley only holds the river itself.
  const riverY = 150 - Math.min(m.inflow, 220) * 0.06;
  const surface = dam ? lakeY : riverY;
  const downY = 150 - Math.min(m.outflow, 200) * 0.3;
  const over = downY < 120;
  const inW = 2 + (m.inflow / 202) * 14;
  const flowDur = (v: number) => `${Math.max(0.35, 2.4 - v / 60)}s`;
  const st = STATUS[m.status];
  const inPath = `M0 ${40 - inW / 2} H${30 - inW / 2} L${bedX(surface) - 1} ${surface}`;
  return (
    <svg className={styles.visual} style={{ maxHeight: 240, background: '#eaf3f6' }} viewBox="0 0 320 196" role="img" aria-label={`${monthLabel(m)}：${dam ? `湖裡 ${fmt(m.storage)} 億立方公尺，` : ''}下游 ${fmt(m.outflow)}。${st.text}`}>
      {/* lake bed and banks */}
      <path d="M0 196 V40 H30 L70 145 L190 150 L190 196 Z" fill="#d9b57c" />
      {!dam && (
        <g fill="#b98a55">
          {[
            [92, 141],
            [122, 143],
            [150, 144],
          ].map(([x, y]) => (
            <path key={x} d={`M${x} ${y} h10 v-7 l-5 -5 l-5 5 Z`} />
          ))}
        </g>
      )}
      {/* upstream river running down the left bank */}
      <path d={inPath} fill="none" stroke="#4f95ad" strokeWidth={inW} strokeLinejoin="round" />
      <path className={styles.flow} style={{ animationDuration: flowDur(m.inflow) }} d={inPath} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.5} strokeDasharray="5 9" />
      {/* water in the lake / valley */}
      <path d={`M${bedX(surface)} ${surface} L190 ${surface} L190 150 L70 145 Z`} fill="#3f86a3" opacity={0.92} />
      {dam && (
        <>
          <line x1={bedX(deadY)} x2={190} y1={deadY} y2={deadY} stroke="#fff" strokeDasharray="3 3" opacity={0.8} />
          <text x={186} y={deadY - 3} fontSize={9} fill="#fff" textAnchor="end">
            放不出的水
          </text>
          <line x1={bedX(55)} x2={190} y1={55} y2={55} stroke="#1f4e79" strokeDasharray="2 3" opacity={0.5} />
          <text x={184} y={52} fontSize={9} fill="#1f4e79" textAnchor="end">
            滿
          </text>
          <text x={120} y={Math.min(lakeY + 16, deadY - 14)} fontSize={11} fill="#fff" textAnchor="middle" fontWeight={700}>
            納瑟湖
          </text>
        </>
      )}
      {/* the dam */}
      {dam && <path d="M186 152 L196 48 L208 48 L224 152 Z" fill="#8b8478" />}
      {/* downstream: banks with fields, river channel */}
      <path d="M190 196 V150 L224 152 L224 120 H252 L260 150 H292 L300 120 H320 V196 Z" fill={dam ? '#d9b57c' : '#d9b57c'} />
      <rect x={224} y={116} width={28} height={4} fill={m.status === 'low' || m.status === 'short' || m.status === 'empty' ? '#c9a03a' : '#7da35a'} />
      <rect x={300} y={116} width={20} height={4} fill={m.status === 'low' || m.status === 'short' || m.status === 'empty' ? '#c9a03a' : '#7da35a'} />
      {over ? (
        <path d={`M224 ${downY} H320 V120 H300 L292 150 H260 L252 120 H224 Z`} fill="#3f86a3" opacity={0.85} />
      ) : (
        <path d={`M${252 + ((downY - 120) / 30) * 8} ${downY} H${300 - ((downY - 120) / 30) * 8} L292 150 H260 Z`} fill="#3f86a3" />
      )}
      {m.outflow > 0.5 && (
        <line
          className={styles.flow}
          style={{ animationDuration: flowDur(m.outflow) }}
          x1={over ? 226 : 262}
          x2={over ? 320 : 290}
          y1={Math.min(downY + 4, 147)}
          y2={Math.min(downY + 4, 147)}
          stroke="#fff"
          strokeOpacity={0.7}
          strokeWidth={1.5}
          strokeDasharray="5 9"
        />
      )}
      {/* labels */}
      <text x={6} y={16} fontSize={12} fontWeight={700} fill="#292720">
        {monthLabel(m)}
      </text>
      <text x={40} y={48} fontSize={10} fill="#1f4e79">
        流入 {fmt(m.inflow)}
      </text>
      <text x={316} y={16} fontSize={11} fill="#6e6656" textAnchor="end">
        {YEARS[m.year].label}・{season(m.month)}
      </text>
      <text x={316} y={Math.min(108, downY - 4)} fontSize={10} fill="#1f4e79" textAnchor="end">
        下游 {fmt(m.outflow)}
      </text>
      <text x={6} y={190} fontSize={9} fill="#7a6544">
        剖面示意・單位：億立方公尺/月
      </text>
      <text x={316} y={190} fontSize={9} fill="#7a6544" textAnchor="end">
        → 地中海
      </text>
    </svg>
  );
}

/** The four years at a glance: monthly downstream flow (bars), need (dashed), lake (line). Tap to jump. */
function Strip({ r, at, dam, onSeek }: { r: DamResult; at: number; dam: boolean; onSeek: (i: number) => void }) {
  const W = 320;
  const H = 98;
  const top = 6;
  const bottom = 66;
  const n = r.months.length;
  const bw = W / n;
  const maxFlow = dam ? 120 : 210;
  const yF = (v: number) => bottom - (Math.min(v, maxFlow) / maxFlow) * (bottom - top);
  const yS = (v: number) => bottom - (v / CAPACITY) * (bottom - top);
  const need = r.months.map((m, i) => `${i * bw},${yF(m.need)} ${(i + 1) * bw},${yF(m.need)}`).join(' ');
  const lake = r.months.map((m, i) => `${(i + 0.5) * bw},${yS(m.storage)}`).join(' ');
  return (
    <svg
      className={styles.chart}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="四年每個月的下游水量，點一下可跳到那個月"
      style={{ cursor: 'pointer' }}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        onSeek(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - box.left) / box.width) * n))));
      }}
    >
      {YEARS.map((y, i) => (
        <g key={i}>
          <rect x={i * 12 * bw} y={top} width={12 * bw} height={bottom - top} fill={i % 2 ? '#00000008' : 'none'} />
          <text x={i * 12 * bw + 3} y={bottom + 13} fontSize={10} fill="#6b6457">
            {y.label}
          </text>
        </g>
      ))}
      <rect x={at * bw} y={top - 4} width={bw} height={bottom - top + 6} fill="#f2c14e" opacity={0.55} />
      {r.months.map((m, i) => (
        <rect key={i} x={i * bw + 0.5} y={yF(m.outflow)} width={bw - 1} height={bottom - yF(m.outflow)} fill={STATUS[m.status].color} />
      ))}
      {dam && <polyline points={need} fill="none" stroke="#292720" strokeWidth={1} strokeDasharray="2 2" opacity={0.6} />}
      {dam && <polyline points={lake} fill="none" stroke="#1f4e79" strokeWidth={2} />}
      <line x1={0} x2={W} y1={bottom} y2={bottom} stroke="#b8ad98" />
      <text x={W - 3} y={H - 3} fontSize={9} fill="#6b6457" textAnchor="end">
        {dam ? '▮下游 ┅需要 ━湖水' : '▮下游水量'}
      </text>
    </svg>
  );
}

export function DamLab({ activityId }: { activityId: string }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [dam, setDam] = useState(true);
  const [release, setRelease] = useState(NEED_TOTAL);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [explained, setExplained] = useState(false);
  const r = simulateDam(release, dam);
  const m = r.months[at];
  const atEnd = at === LAST;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setAt((a) => {
        if (a >= LAST) {
          setPlaying(false);
          return a;
        }
        return a + 1;
      });
    }, STEP_MS);
    return () => clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (atEnd) markActivityDone(activityId);
  }, [atEnd, activityId]);

  const play = () => {
    if (atEnd) setAt(0);
    setPlaying(!playing || atEnd);
  };
  const seek = (i: number) => {
    setPlaying(false);
    setAt(i);
  };
  const v = VERDICT[r.verdict];

  return (
    <div className={styles.lab}>
      <p className={styles.question}>擋住尼羅河的洪水，是好事還是壞事？</p>
      <p className={styles.how}>一年一般、三年乾旱。看湖水和下游每個月怎麼變，再調整每年放多少水。</p>

      <div className={styles.toggle} role="group" aria-label="水壩">
        <button type="button" aria-pressed={!dam} onClick={() => setDam(false)}>
          高壩之前
        </button>
        <button type="button" aria-pressed={dam} onClick={() => setDam(true)}>
          有高壩
        </button>
      </div>

      <Scene m={m} dam={dam} />
      <p className={styles.status} aria-live="polite">
        {STATUS[m.status].text}
      </p>

      <div className={styles.result}>
        {dam && (
          <div>
            <strong className={m.storage <= DEAD + 1 ? styles.bottleneck : undefined}>{fmt(m.storage)}</strong>
            <span>湖裡的水</span>
          </div>
        )}
        <div>
          <strong>
            {fmt(m.outflow)}
            {dam && <small style={{ fontSize: 'calc(13px * var(--fs))', fontWeight: 400 }}> / 需要 {m.need}</small>}
          </strong>
          <span>這個月流到下游</span>
        </div>
      </div>

      <Strip r={r} at={at} dam={dam} onSeek={seek} />

      <div className={styles.slider} style={{ gridTemplateColumns: '44px 1fr 3.6em' }}>
        <button type="button" onClick={play} aria-label={playing ? '暫停' : '播放'} style={{ minWidth: 44, minHeight: 40, borderRadius: 20, border: '1px solid var(--line)', background: '#fff' }}>
          {playing ? '⏸' : atEnd ? '↺' : '▶'}
        </button>
        <input type="range" min={0} max={LAST} value={at} onChange={(e) => seek(+e.target.value)} aria-label="月份" aria-valuetext={monthLabel(m)} />
        <output>
          {m.month + 1} 月
        </output>
      </div>

      {dam && (
        <>
          <label className={styles.slider} style={{ gridTemplateColumns: '4.4em 1fr 3.6em' }}>
            <span>每年放水</span>
            <input
              type="range"
              min={RELEASE_MIN}
              max={RELEASE_MAX}
              step={25}
              value={release}
              onChange={(e) => setRelease(+e.target.value)}
              aria-label="每年放到下游的水量（億立方公尺）"
            />
            <output>{release} 億</output>
          </label>
          <p className={styles.how} style={{ margin: 0 }}>
            放太少 → 田不夠水；放太多 → 乾旱年湖水用光
          </p>
        </>
      )}

      {atEnd && (
        <div className={styles.result}>
          <div>
            <strong className={v.bad ? styles.bottleneck : undefined}>{v.title}</strong>
            <span>{v.text}</span>
          </div>
          {dam ? (
            <div>
              <strong>{fmt(r.minStorage)}</strong>
              <span>湖水最低</span>
            </div>
          ) : (
            <div>
              <strong>
                {r.floodMonths} / {r.shortMonths}
              </strong>
              <span>氾濫 / 枯水（月）</span>
            </div>
          )}
        </div>
      )}

      <div className={styles.actions}>
        {!explained && (
          <button
            type="button"
            className={styles.primary}
            onClick={() => {
              setExplained(true);
              markActivityDone(activityId);
            }}
          >
            看解釋
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setRelease(NEED_TOTAL);
            setDam(true);
            setAt(0);
            setPlaying(!reduce);
            setExplained(false);
          }}
        >
          重來
        </button>
      </div>

      {explained && (
        <div className={styles.explain}>
          <p>
            <b>怎麼看：</b>上圖是剖面：左邊尼羅河流進納瑟湖（Lake Nasser），中間是高壩，右邊是下游的河道和農田。
            下方長條是四年裡每個月流到下游的水；虛線是下游需要的水，深藍線是湖裡的水。點長條可以跳到那個月。
          </p>
          <p>
            <b>「每年放水」在調什麼：</b>高壩每年要決定放多少水到下游。依 1959 年埃及與蘇丹的協議，埃及每年分到約 555
            億立方公尺。放太少，農田和城市不夠用；放太多，用不完的水流進地中海浪費掉，湖水也越來越少，遇上連續乾旱年，湖水降到出水口以下（死水位）就再也放不出來，下游整個缺水。
            湖的用處就是把豐水年的水存起來，留到乾旱年用。
          </p>
          <p>
            <b>一年裡的變化：</b>建壩前，8～9 月洪水一個月就有約 200 億，4～6 月卻只剩 20 億左右。建壩後湖水在 8～10
            月洪水來時漲回，春夏放水灌溉時下降；下游改成照需要放：夏天種稻和棉花用水最多，1 月放最少，順便清理渠道。
          </p>
          <p>
            沒有高壩時，洪水帶來肥沃的淤泥，但水太大會沖毀村莊，水太小又會鬧饑荒。1970 年完工的高壩能存下超過一整年的河水。
            1980 年代非洲大乾旱，尼羅河連年水少，埃及就是靠湖裡的存水撐過去。
          </p>
          <p>
            代價也很大：淤泥沉在湖底，下游農田改靠化學肥料，三角洲海岸也在後退；大片湖面每年蒸發大量的水；
            約十萬名努比亞人被迫搬遷（圖裡湖底的小房子），<OutLink to="/place/abu-simbel">阿布辛貝神殿</OutLink>等古蹟也得整座搬家。
          </p>
          <p>
            <span className={styles.tag}>示意</span> 數字依多年平均約略估算：天然年流量約 840 億立方公尺，上游蘇丹用掉一部分，流進湖約
            655 億；湖總容量約 1,620 億，其中約 {DEAD} 億在出水口以下放不出來；湖面每年蒸發約 100 億；乾旱年設為一般年的六成。1
            億立方公尺大約是 4 萬座奧運游泳池。
          </p>
        </div>
      )}
    </div>
  );
}
