import type { ReactNode } from 'react';
import lab from '../Lab.module.css';
import { OutLink } from '../../app/OutLink';
import type { QuizSet } from './types';

/* ---------- 文明博物館：認木乃伊 ---------- */

const CASE = (
  <>
    <rect width={320} height={160} fill="#1d1b22" />
    <rect x={14} y={40} width={292} height={96} rx={6} fill="#2c2a33" stroke="#6b6577" />
    <rect x={14} y={40} width={292} height={96} rx={6} fill="#9fc3d6" opacity={0.08} />
  </>
);

interface MummyLook {
  hair?: string;
  /** Long hair spread out behind the head. */
  longHair?: boolean;
  wounds?: boolean;
  /** Thick neck wrapping. */
  neck?: boolean;
  /** Peppercorns in a hooked nose. */
  pepper?: boolean;
  calm?: boolean;
  extra?: ReactNode;
}

/** A royal mummy lying in a glass case, head on the left. */
const mummy = (m: MummyLook): ReactNode => (
  <>
    {CASE}
    {/* body wrapped in linen */}
    <path d="M96 72 Q200 62 290 80 Q298 90 290 100 Q200 116 96 108 Z" fill="#c9b48a" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${110 + i * 20} ${68 - (i % 2)} Q${116 + i * 20} 90 ${108 + i * 20} ${110 + (i % 2)}`} stroke="#a8925f" strokeWidth={2} fill="none" />
    ))}
    {/* crossed arms */}
    <path d="M110 78 L150 98 M110 100 L150 80" stroke="#8a7346" strokeWidth={6} strokeLinecap="round" />
    {/* neck */}
    <rect x={84} y={76} width={18} height={30} rx={4} fill={m.neck ? '#e9dcbc' : '#7a5a3a'} />
    {m.neck && [80, 86, 92, 98].map((y) => <path key={y} d={`M84 ${y} L102 ${y + 4}`} stroke="#c9b48a" strokeWidth={2} />)}
    {/* hair */}
    {m.longHair && <path d="M34 66 Q20 92 34 122 L60 116 Q48 92 58 70 Z" fill={m.hair ?? '#7a4a2a'} />}
    {/* head (profile, face up) */}
    <ellipse cx={62} cy={92} rx={26} ry={22} fill="#7a5a3a" />
    {m.hair && !m.longHair && <path d="M38 86 Q40 70 56 68 Q48 80 44 96 Z" fill={m.hair} />}
    {/* face: nose and closed eye */}
    <path d={m.pepper ? 'M70 72 Q80 58 84 70 Q80 74 76 76 Z' : 'M70 74 Q76 66 80 72 Q76 76 72 76 Z'} fill="#6a4c30" />
    {m.pepper && [77, 81].map((x) => <circle key={x} cx={x} cy={71} r={1.8} fill="#1a1a1a" />)}
    <path d="M58 76 Q64 72 70 78" stroke="#3a2818" strokeWidth={2} fill="none" />
    <path d={m.calm ? 'M74 90 Q78 92 82 90' : 'M74 92 Q79 86 84 94'} stroke="#3a2818" strokeWidth={2} fill="none" />
    {m.wounds && (
      <g stroke="#d14a3a" strokeWidth={3} strokeLinecap="round">
        <path d="M50 72 L60 80" />
        <path d="M66 82 L72 90" />
        <path d="M44 98 L54 102" />
      </g>
    )}
    {m.extra}
  </>
);

const toothBox = (
  <g transform="translate(220 118)">
    <rect x={-22} y={-14} width={44} height={26} rx={3} fill="#8a6a3a" stroke="#d9b45a" />
    <ellipse cx={0} cy={0} rx={14} ry={7} fill="none" stroke="#f3e2b0" strokeWidth={1.5} />
    <path d="M30 -2 Q36 -10 42 -2 L40 8 L32 8 Z" fill="#f4f1ea" />
  </g>
);

const lock = (
  <g transform="translate(250 120)">
    <path d="M-8 0 Q-16 -10 -6 -16 Q2 -10 -4 0 Z" fill="#7a4a2a" />
    <rect x={-20} y={-4} width={30} height={16} rx={3} fill="#8a6a3a" stroke="#d9b45a" />
  </g>
);

export const royalMummies: QuizSet = {
  question: '同一個廳裡躺著二十多位法老，你認得出誰是誰嗎？',
  how: '看圖和線索，猜猜這是哪位國王或王后。',
  items: [
    {
      draw: mummy({ hair: '#a5502a', pepper: true }),
      clue: '鼻孔裡塞了胡椒粒，撐住高挺的鷹鉤鼻；頭頂還有一撮紅棕色頭髮。',
      options: ['塞提一世', '拉美西斯二世', '圖特摩斯三世', '阿蒙霍特普一世'],
      answer: 1,
      explain: '拉美西斯二世活到九十歲左右。1976 年他的木乃伊長了黴菌，被送到巴黎治療，據說還辦了一本護照，職業欄寫「國王（已故）」。',
    },
    {
      draw: mummy({ wounds: true }),
      clue: '額頭和臉上有斧頭、刀和矛的傷口，表情扭曲，像死前很痛苦。',
      options: ['拉美西斯三世', '哈特謝普蘇特', '塞肯內拉・陶', '梅倫普塔'],
      answer: 2,
      explain: '塞肯內拉・陶帶頭對抗佔領北埃及的西克索人，死於戰鬥。2021 年的 CT 研究認為他是被俘後處決的。他在法老遊行裡排第一個。',
    },
    {
      draw: mummy({ extra: toothBox }),
      clue: '一個刻著她名字的小盒子裡有顆臼齒，剛好對上這具木乃伊嘴裡的缺牙。',
      options: ['泰伊', '哈特謝普蘇特', '奈菲爾塔莉', '梅莉塔蒙'],
      answer: 1,
      explain: '2007 年靠這顆牙，認出一具無名的「胖女人」木乃伊就是女法老哈特謝普蘇特。CT 顯示她晚年可能有糖尿病和骨癌。',
    },
    {
      draw: mummy({ neck: true }),
      clue: '脖子纏著特別厚的布。CT 掃描發現，布底下有一道深深的刀傷。',
      options: ['拉美西斯三世', '塞提一世', '圖坦卡門', '阿肯那頓'],
      answer: 0,
      explain: '古代審判紀錄寫著後宮有人密謀殺拉美西斯三世。2012 年 CT 證實他的喉嚨被割開，祭司包上厚布、放進護身符，想在來世「治好」傷口。',
    },
    {
      draw: mummy({ longHair: true, hair: '#6a3a22', extra: lock }),
      clue: '一頭長長的頭髮。孫子墓裡一個小盒中的一綹頭髮，和她的頭髮對上了。',
      options: ['克麗奧佩脫拉', '奈菲爾蒂蒂', '泰伊', '哈特謝普蘇特'],
      answer: 2,
      explain: '泰伊王后是圖坦卡門的奶奶。她的木乃伊原本叫「老婦人」，2010 年用 DNA 比對確認。圖坦卡門把奶奶的頭髮帶進了自己的墓。',
    },
    {
      draw: mummy({ calm: true }),
      clue: '公認臉保存得最好、表情像在安睡；他的兒子比他更有名。',
      options: ['塞提一世', '圖坦卡門', '拉美西斯九世', '圖特摩斯四世'],
      answer: 0,
      explain: '塞提一世是拉美西斯二世的父親。他的墓是帝王谷最長、最華麗的一座，木乃伊卻被盜墓賊扯壞，幸好臉完好如初。',
    },
  ],
  wrap: (
    <>
      <p>
        這些木乃伊大多來自兩個「藏屍洞」：古代祭司為了躲盜墓賊，把法老們偷偷集中藏起來，19 世紀才被發現。故事在
        <OutLink to="/myths/royal-cache">法老藏身洞</OutLink>。
      </p>
      <p>
        <span className={lab.tag}>示意</span> 圖是簡化的畫，不是真的木乃伊長相。木乃伊廳內請保持安靜、不要用閃光燈。
      </p>
    </>
  ),
};

/* ---------- 舊埃及博物館：猜鎮館之寶 ---------- */

const ROOM = <rect width={320} height={160} fill="#efe3cc" />;
const plinth = (x: number, w: number) => <rect x={x - w / 2} y={132} width={w} height={14} fill="#b9a789" />;

const khufu = (
  <>
    {ROOM}
    {plinth(110, 60)}
    {/* tiny seated king */}
    <g transform="translate(110 132)">
      <rect x={-8} y={-20} width={16} height={20} fill="#d8c7a0" />
      <rect x={-6} y={-36} width={10} height={18} rx={3} fill="#e6d6b0" />
      <circle cx={-1} cy={-42} r={6} fill="#e6d6b0" />
      <path d="M-7 -46 L-1 -52 L5 -46" fill="#c33" />
    </g>
    {/* a hand for scale */}
    <path d="M190 146 L190 96 Q196 88 202 96 L202 70 Q208 62 214 70 L214 64 Q220 56 226 64 L226 72 Q232 64 238 72 L238 112 Q256 96 262 104 L240 146 Z" fill="#e8c4a0" stroke="#b58c66" />
    <text x={110} y={22} textAnchor="middle" fontSize={12} fill="#6b5a3c">
      7.5 公分
    </text>
  </>
);

const sheikh = (
  <>
    {ROOM}
    {plinth(150, 90)}
    <g transform="translate(150 132)">
      <path d="M-12 0 L-10 -40 L10 -40 L12 0 Z" fill="#a07a4a" />
      <ellipse cx={0} cy={-56} rx={20} ry={22} fill="#b8895a" />
      <ellipse cx={0} cy={-90} rx={13} ry={15} fill="#b8895a" />
      <circle cx={-5} cy={-92} r={2} fill="#fff" />
      <circle cx={5} cy={-92} r={2} fill="#fff" />
      <path d="M24 -70 L28 0" stroke="#6a4a2a" strokeWidth={4} />
    </g>
    <text x={240} y={60} fontSize={22}>
      🗣️
    </text>
  </>
);

const rahotep = (
  <>
    <rect width={320} height={160} fill="#2a1f18" />
    <circle cx={60} cy={120} r={40} fill="#f0a040" opacity={0.25} />
    <text x={50} y={136} fontSize={26}>
      🔥
    </text>
    {[
      [150, '#a55a32'],
      [220, '#e6c48a'],
    ].map(([x, skin]) => (
      <g key={x as number} transform={`translate(${x} 140)`}>
        <rect x={-18} y={-60} width={36} height={60} fill="#f4f1ea" />
        <ellipse cx={0} cy={-76} rx={16} ry={18} fill={skin as string} />
        <path d="M-16 -86 Q0 -104 16 -86 L16 -70 L-16 -70 Z" fill="#1a1a1a" opacity={x === 220 ? 1 : 0.2} />
        {[-6, 6].map((dx) => (
          <g key={dx}>
            <ellipse cx={dx} cy={-78} rx={4.5} ry={3} fill="#fff" />
            <circle cx={dx} cy={-78} r={2} fill="#1a1a1a" />
          </g>
        ))}
      </g>
    ))}
  </>
);

const silverCoffin = (
  <>
    <rect width={320} height={160} fill="#1f2430" />
    <path d="M40 80 Q60 44 110 48 L270 56 Q290 80 270 104 L110 112 Q60 116 40 80 Z" fill="#c8ccd2" stroke="#8a9098" strokeWidth={2} />
    <path d="M40 80 L22 76 L40 72" fill="#d9a93a" />
    <circle cx={54} cy={72} r={3} fill="#1a1a1a" />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M${130 + i * 22} 52 L${126 + i * 22} 108`} stroke="#9aa0a8" strokeWidth={2} />
    ))}
  </>
);

const stele = (
  <>
    {ROOM}
    <path d="M110 150 L110 34 Q160 4 210 34 L210 150 Z" fill="#3a3a3e" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M120 ${52 + i * 8} L200 ${52 + i * 8}`} stroke="#77777e" strokeWidth={2} strokeDasharray="3 4" />
    ))}
    <rect x={118} y={128} width={84} height={10} fill="none" stroke="#d9b45a" strokeWidth={2} />
  </>
);

const djoser = (
  <>
    {ROOM}
    <rect x={60} y={20} width={200} height={130} fill="#c9b48a" />
    <circle cx={140} cy={70} r={6} fill="#2a2018" />
    <circle cx={180} cy={70} r={6} fill="#2a2018" />
    <text x={160} y={120} textAnchor="middle" fontSize={12} fill="#5a4a2c">
      密室的牆
    </text>
  </>
);

export const tahrirTreasures: QuizSet = {
  question: '十幾萬件文物裡，哪幾件一定要看？',
  how: '看圖和線索，猜猜是哪件鎮館之寶。',
  items: [
    {
      draw: khufu,
      clue: '比手掌還小，卻是最大金字塔主人唯一完整的雕像。',
      options: ['卡夫拉', '胡夫', '孟卡拉', '左塞爾'],
      answer: 1,
      explain: '胡夫象牙小雕像只有 7.5 公分。1903 年先挖到身體，考古學家叫工人篩了三週的土，才找回那顆小小的頭。',
    },
    {
      draw: sheikh,
      clue: '工人挖出這尊木像時大叫：「這不是我們的村長嗎！」',
      options: ['村長木像', '拉霍特普', '書記官坐像', '卡夫拉坐像'],
      answer: 0,
      explain: '他其實是一位叫卡阿培爾的祭司，四千五百年前的木雕。「村長」（Sheikh el-Balad）這個外號一直沿用到今天。',
    },
    {
      draw: rahotep,
      clue: '傳說工人在火光下看到這對雕像的眼睛，嚇得丟下工具逃跑。',
      options: ['梅杜姆群鵝', '拉霍特普夫婦', '左塞爾坐像', '阿肯那頓巨像'],
      answer: 1,
      explain: '拉霍特普夫婦的眼睛用水晶和石頭鑲嵌，在暗處會反光，看起來像活人。顏色也幾乎沒褪：丈夫皮膚深、妻子淺，是當時的藝術習慣。',
    },
    {
      draw: silverCoffin,
      clue: '老鷹頭的棺材，用一種當時比黃金還貴的金屬做成。',
      options: ['圖坦卡門金棺', '普蘇森尼斯的銀棺', '尤雅的木棺', '胡夫的石棺'],
      answer: 1,
      explain: '埃及不產銀，銀要從外國運來，所以比金子還珍貴。1940 年在塔尼斯發現時碰上二戰，這批寶藏的名氣一直被圖坦卡門蓋過。',
    },
    {
      draw: stele,
      clue: '一塊黑色石碑，第一次在古文字裡出現「以色列」這個名字。',
      options: ['羅塞塔石碑', '梅倫普塔石碑', '納爾邁調色板', '夢境石碑'],
      answer: 1,
      explain: '梅倫普塔是拉美西斯二世的兒子，石碑記他的戰功。羅塞塔石碑則不在埃及，它在倫敦的大英博物館，館裡放的是複製品。',
    },
    {
      draw: djoser,
      clue: '原本關在密室裡，只能透過牆上兩個小洞往外看。',
      options: ['左塞爾坐像', '村長木像', '孟卡拉三人像', '卡夫拉坐像'],
      answer: 0,
      explain: '左塞爾坐像放在階梯金字塔旁的密室，讓國王的靈魂「看」祭品。寶石眼睛被盜墓賊挖走，所以眼窩是空的。',
    },
  ],
  wrap: (
    <>
      <p>
        這些都在舊埃及博物館一樓和二樓。展品偶爾會調動或借展到別館，找不到就問館員，或到
        <OutLink to="/collection">館藏圖鑑</OutLink>先看照片。
      </p>
      <p>
        <span className={lab.tag}>示意</span> 圖是簡化的畫，到現場對照真品。
      </p>
    </>
  ),
};
