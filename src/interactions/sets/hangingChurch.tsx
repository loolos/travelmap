import lab from '../Lab.module.css';
import type { HotspotSet } from './types';

const STONE = '#d8c7a4';
const BRICK = '#b5674a';
const LINE = '#8f7d5f';
const WOOD = '#8a5a35';
const G = 225; // street level
const F = 140; // church floor

/** Roman tower with alternating stone and brick courses. */
const tower = (x: number, w: number) => (
  <g key={x}>
    <rect x={x} y={F} width={w} height={G - F} fill={STONE} stroke={LINE} />
    {[160, 185, 210].map((y) => (
      <rect key={y} x={x} y={y} width={w} height={5} fill={BRICK} />
    ))}
  </g>
);

/** The Hanging Church (al-Muallaqa), simplified side section over the Roman gate of Babylon Fortress. */
export const hangingChurch: HotspotSet = {
  question: '教堂為什麼會「懸」在半空中？',
  how: '點數字，從羅馬城門一路看到屋頂。',
  width: 320,
  height: 240,
  draw: (
    <>
      <rect width={320} height={240} fill="#e3edf2" />
      <rect y={G} width={320} height={15} fill="#cdb990" />
      {/* Roman gate towers and the passage between them */}
      {tower(120, 40)}
      {tower(210, 40)}
      <rect x={160} y={F + 10} width={50} height={G - F - 10} fill="#9fb1bb" opacity={0.35} />
      <path d={`M160 ${G} L160 ${F + 18} Q185 ${F + 4} 210 ${F + 18} L210 ${G}`} fill="none" stroke={LINE} strokeDasharray="3 3" />
      {/* church floor with a glass panel */}
      <rect x={104} y={F - 6} width={190} height={6} fill="#c9b48c" stroke={LINE} />
      <rect x={175} y={F - 6} width={20} height={6} fill="#bfe3f2" stroke="#5b8fa6" />
      {/* nave walls */}
      <rect x={104} y={86} width={190} height={F - 92} fill="#f4efe4" stroke={LINE} />
      {[130, 170, 210, 250].map((x) => (
        <rect key={x} x={x} y={96} width={8} height={18} rx={4} fill="#c6d3da" />
      ))}
      {/* ark-shaped wooden roof: an upturned hull */}
      <path d="M100 86 Q199 40 298 86 Z" fill={WOOD} />
      {[130, 165, 199, 233, 268].map((x) => (
        <line key={x} x1={x} y1={86} x2={x} y2={86 - (x < 199 ? x - 100 : 298 - x) * 0.45} stroke="#6b4426" />
      ))}
      {/* iconostasis */}
      <rect x={262} y={104} width={26} height={30} fill="#3b2a1e" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={265 + i * 8} y={108} width={6} height={10} fill="#e8c873" />
      ))}
      {/* pulpit on thin columns */}
      <rect x={226} y={112} width={20} height={6} fill="#f7f4ee" stroke={LINE} />
      {[228, 232, 236, 240, 244].map((x) => (
        <line key={x} x1={x} y1={118} x2={x} y2={F - 6} stroke={x === 236 ? '#222' : LINE} strokeWidth={1.5} />
      ))}
      {/* twin bell towers on the façade */}
      {[64, 88].map((x) => (
        <g key={x}>
          <rect x={x} y={58} width={14} height={F - 52} fill="#fbfaf6" stroke={LINE} />
          <path d={`M${x} 58 L${x + 7} 44 L${x + 14} 58 Z`} fill="#fbfaf6" stroke={LINE} />
          <line x1={x + 7} y1={44} x2={x + 7} y2={34} stroke={LINE} />
        </g>
      ))}
      {/* 29 steps */}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={10 + i * 7} y={G - (i + 1) * 10} width={60 - i * 7} height={10} fill="#e2d6bd" stroke={LINE} strokeWidth={0.5} />
      ))}
      <text x={6} y={236} fontSize={10} fill="#6e6656">
        剖面示意
      </text>
    </>
  ),
  spots: [
    {
      x: 140,
      y: 195,
      title: '羅馬城門塔樓',
      body: '約西元 300 年羅馬人蓋的巴比倫要塞南門。一層石頭、幾層紅磚交錯，現在還看得到。',
    },
    {
      x: 185,
      y: 180,
      title: '底下是空的',
      body: '教堂中殿就架在兩座塔樓上，底下是古城門的通道，所以叫「懸空教堂」（al-Muallaqa）。中殿地板有幾塊玻璃，可以往下看。',
    },
    {
      x: 40,
      y: 205,
      title: '29 級階梯',
      body: '從街上走進小院，再爬 29 級階梯才到門口：教堂比街面高出一整層樓。',
    },
    {
      x: 199,
      y: 70,
      title: '方舟屋頂',
      body: '中殿的木頭拱頂像一艘倒過來的船，象徵諾亞方舟：教會像方舟一樣載著信徒。',
    },
    {
      x: 236,
      y: 126,
      title: '大理石講道台',
      body: '約 11 世紀的講道台，架在一排細柱上。導遊常說柱子代表耶穌和門徒，那根黑柱是出賣耶穌的猶大。',
    },
    {
      x: 275,
      y: 120,
      title: '聖像屏',
      en: 'Iconostasis',
      body: '隔開祭壇的木屏，烏木鑲象牙，約 12–13 世紀。後面是祭壇，只有神職人員能進去。',
    },
    {
      x: 78,
      y: 50,
      title: '雙鐘樓正面',
      body: '兩座白色鐘樓是 19 世紀才加上的，後面的教堂從 7 世紀末就在這裡，10 世紀大修。',
    },
  ],
  wrap: (
    <>
      <p>
        懸空教堂不是真的飄在空中，而是<b>把羅馬城門當成地基</b>：羅馬人的要塞、科普特人的教堂，一層疊一層。
      </p>
      <p>
        <span className={lab.tag}>示意</span> 剖面大幅簡化，比例不準。講道台柱子的數目各家說法不同。
      </p>
    </>
  ),
};
