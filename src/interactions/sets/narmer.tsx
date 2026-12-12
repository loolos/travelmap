import lab from '../Lab.module.css';
import type { HotspotSet } from './types';

const STONE = '#6f7466';
const LINE = '#3f4339';
const RELIEF = '#8d9283';

/** The Narmer Palette, smiting side (simplified). */
export const narmer: HotspotSet = {
  question: '五千年前的一塊石板，怎麼講「國王統一埃及」？',
  how: '點數字，從上往下讀這塊調色板。',
  width: 240,
  height: 320,
  draw: (
    <>
      <rect width={240} height={320} fill="#efe3cc" />
      {/* palette outline */}
      <path d="M40 20 Q120 4 200 20 L206 250 Q120 318 34 250 Z" fill={STONE} stroke={LINE} strokeWidth={3} />
      {/* top register: two cow heads and the serekh */}
      {[60, 180].map((x) => (
        <g key={x}>
          <path d={`M${x - 14} 30 Q${x - 22} 18 ${x - 18} 12 M${x + 14} 30 Q${x + 22} 18 ${x + 18} 12`} stroke={LINE} strokeWidth={3} fill="none" />
          <path d={`M${x - 14} 28 L${x + 14} 28 L${x + 8} 56 L${x - 8} 56 Z`} fill={RELIEF} stroke={LINE} />
        </g>
      ))}
      <rect x={104} y={22} width={32} height={34} fill={RELIEF} stroke={LINE} />
      <path d="M110 38 Q120 30 130 38 Q120 44 110 38 Z" fill={LINE} />
      <path d="M114 48 L126 48" stroke={LINE} strokeWidth={3} />
      <path d="M40 62 L200 62" stroke={LINE} strokeWidth={2} />
      {/* king with white crown smiting */}
      <g fill={RELIEF} stroke={LINE} strokeWidth={1.5}>
        <path d="M92 76 Q86 96 92 104 L104 104 Q106 92 100 76 Z" />
        <circle cx={98} cy={112} r={8} />
        <rect x={90} y={120} width={16} height={46} />
        <path d="M90 166 L84 206 M106 166 L114 206" strokeWidth={5} />
        <path d="M92 124 L70 86" strokeWidth={5} />
        <circle cx={68} cy={82} r={6} />
        <path d="M106 128 L140 150" strokeWidth={5} />
      </g>
      {/* kneeling enemy */}
      <g fill={RELIEF} stroke={LINE} strokeWidth={1.5}>
        <circle cx={148} cy={150} r={7} />
        <path d="M142 158 L136 196 L160 196 L154 158 Z" />
      </g>
      {/* falcon on papyrus */}
      <g fill={RELIEF} stroke={LINE} strokeWidth={1.5}>
        <path d="M150 80 Q160 70 172 76 L176 90 L160 92 Z" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${150 + i * 6} 110 L${148 + i * 6} 94`} />
        ))}
        <rect x={146} y={108} width={34} height={8} />
        <path d="M156 92 Q150 100 146 112" fill="none" />
      </g>
      {/* sandal bearer */}
      <g fill={RELIEF} stroke={LINE} strokeWidth={1.5}>
        <circle cx={56} cy={176} r={6} />
        <rect x={50} y={182} width={12} height={28} />
        <ellipse cx={46} cy={178} rx={6} ry={3} />
      </g>
      <path d="M40 216 L200 216" stroke={LINE} strokeWidth={2} />
      {/* bottom register: two fleeing enemies */}
      {[90, 150].map((x) => (
        <g key={x} fill={RELIEF} stroke={LINE} strokeWidth={1.5}>
          <circle cx={x} cy={234} r={7} />
          <path d={`M${x - 6} 240 L${x - 16} 270 M${x + 4} 240 L${x + 14} 266`} strokeWidth={5} />
        </g>
      ))}
    </>
  ),
  spots: [
    {
      x: 60,
      y: 42,
      title: '兩個母牛頭',
      body: '最上面兩側各有一個長著牛角的女性臉孔，是母牛女神（後來的哈索爾），從天上守護國王。',
    },
    {
      x: 120,
      y: 40,
      title: '國王的名字',
      en: 'Narmer',
      body: '方框裡是一條鯰魚和一把鑿子，讀作「納爾邁」，大約是「兇猛的鯰魚」。這是最早的王名寫法之一，比王名圈還早。',
    },
    {
      x: 82,
      y: 96,
      title: '白冠與權杖',
      body: '國王戴著高高的白冠，這是上埃及（南方）的王冠。他抓住敵人的頭髮、舉起權杖，這個「打擊敵人」的姿勢後來在神殿牆上用了三千年。',
    },
    {
      x: 164,
      y: 96,
      title: '老鷹與紙莎草',
      body: '荷魯斯老鷹站在長著紙莎草的土地上，用繩子牽著一顆人頭。紙莎草長在北方的三角洲：意思是國王征服了下埃及。',
    },
    {
      x: 52,
      y: 194,
      title: '提鞋的僕人',
      body: '國王身後的小人拿著國王的涼鞋。國王打赤腳，表示他站在神聖的地方，這是一場儀式。',
    },
    {
      x: 120,
      y: 252,
      title: '翻到背面',
      body: '最下面是逃跑的敵人。背面的國王改戴下埃及的紅冠，中間有兩隻脖子纏在一起的長頸怪獸，圍出一個圓槽，就是磨顏料的地方。',
    },
  ],
  wrap: (
    <>
      <p>
        納爾邁調色板高約 64 公分，1898 年出土。它常被說成「上下埃及統一」的紀念碑；學者提醒，它也可能只是在誇耀一場勝利，或記錄一場儀式。
      </p>
      <p>
        <span className={lab.tag}>示意</span> 插畫簡化了人物與比例，到現場繞到背面，找找那兩隻長頸怪獸。
      </p>
    </>
  ),
};
