/** 誰改了名字？ Cases of erased or re-carved pharaoh names (data only; drawings live in NameErase.tsx). */

export type Scene = 'figure' | 'word' | 'stela' | 'statue' | 'pylon';

export interface UsurpCase {
  id: string;
  scene: Scene;
  /** Where to see it (short). */
  where: string;
  /** What you notice before the raking light. */
  look: string;
  /** What the raking light shows. */
  clue: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
  /** Real photo shown with the answer (asset id). */
  photoId: string;
}

export const CASES: UsurpCase[] = [
  {
    id: 'hatshepsut',
    photoId: 'usurp-hatshepsut',
    scene: 'figure',
    where: '卡納克・紅色小禮拜堂',
    look: '阿蒙神面前，站著一個只剩粗糙輪廓的人形。',
    clue: '原本是一位頭戴王冠的法老，連旁邊的王名圈也被整個鑿平。',
    question: '是誰把這位法老鑿掉的？',
    options: ['圖特摩斯三世', '拉美西斯二世', '羅馬士兵'],
    answer: 0,
    explain:
      '被鑿掉的是女王哈特謝普蘇特。她死後約二十年，與她共治過的圖特摩斯三世下令鑿掉她的人像和名字，有些改刻成先王的名字。學者多認為是為了讓王位穩穩傳給自己的兒子。',
  },
  {
    id: 'amun',
    photoId: 'usurp-amun',
    scene: 'word',
    where: '卡納克的牆和柱子',
    look: '王名圈的上半截被鑿成一塊坑坑洞洞的凹痕。',
    clue: '被鑿掉的三個字是 𓇋𓅓𓈖「阿蒙」。下面的 𓊵 還在：這是阿蒙霍特普（阿蒙滿意）的名字。',
    question: '是誰專門鑿掉「阿蒙」這個字？',
    options: ['阿肯那頓', '圖特摩斯三世', '荷倫希布'],
    answer: 0,
    explain:
      '阿肯那頓只拜太陽圓盤阿頓，派人走遍神殿鑿掉「阿蒙」，連他父親阿蒙霍特普三世名字裡的阿蒙也不放過。他死後阿蒙又被補刻回去，補過的地方常比周圍低一點、刻工也較粗。',
  },
  {
    id: 'restoration',
    photoId: 'usurp-restoration',
    scene: 'stela',
    where: '圖坦卡門的復興碑（今在開羅埃及博物館）',
    look: '石碑上的王名圈，看起來比周圍的牆面低一層。',
    clue: '王名圈被磨低後重刻，底下還隱約留著舊名字的筆畫。',
    question: '圖坦卡門的碑，誰把名字換成自己的？',
    options: ['荷倫希布', '阿肯那頓', '拉美西斯二世'],
    answer: 0,
    explain:
      '圖坦卡門恢復阿蒙信仰，在卡納克立了這塊「復興碑」記功。後來的法老荷倫希布把碑上的名字改成自己的，把功勞收歸己有。',
  },
  {
    id: 'ramesses',
    photoId: 'usurp-ramesses',
    scene: 'statue',
    where: '路克索神殿・拉美西斯庭院',
    look: '巨像身上的王名圈刻得特別深、特別大。',
    clue: '新名字旁邊，還看得到原本較淺、較小的刻痕。',
    question: '這尊像原本是誰的？',
    options: ['阿蒙霍特普三世', '一開始就是拉美西斯二世', '亞歷山大大帝'],
    answer: 0,
    explain:
      '拉美西斯二世是有名的「改名大王」，常把前人的雕像改刻上自己的名字，這裡就有原屬阿蒙霍特普三世的像。他的名字刻得又深又大，讓後人難以再改。',
  },
  {
    id: 'akhenaten',
    photoId: 'usurp-talatat',
    scene: 'pylon',
    where: '卡納克的第二、第九、第十塔門',
    look: '塔門裡面不是實心的，而是塞滿了一樣大小的小石塊。',
    clue: '小石塊上刻著太陽圓盤，光芒的末端是一隻隻小手：這是阿頓神。',
    question: '這些被拆掉、塞進塔門的石塊，原本屬於誰？',
    options: ['阿肯那頓', '哈特謝普蘇特', '托勒密王朝'],
    answer: 0,
    explain:
      '阿肯那頓在卡納克東邊蓋了阿頓神殿，用的是約半公尺長、一人搬得動的小石塊（塔拉塔特）。他死後神殿被拆，數萬塊石頭被當成填料塞進新塔門；後來的王表也直接跳過他，好像他從沒存在過。',
  },
];

export interface UsurpState {
  i: number;
  lit: boolean;
  picked: number | null;
  score: number;
}

export const startUsurp = (): UsurpState => ({ i: 0, lit: false, picked: null, score: 0 });

/** Raking light must come before an answer. */
export const light = (s: UsurpState): UsurpState => ({ ...s, lit: true });

export function pick(s: UsurpState, k: number): UsurpState {
  if (!s.lit || s.picked !== null) return s;
  const right = k === CASES[s.i].answer;
  return { ...s, picked: k, score: s.score + Number(right) };
}

export const isLast = (s: UsurpState) => s.i === CASES.length - 1;
export const isDone = (s: UsurpState) => isLast(s) && s.picked !== null;

export function next(s: UsurpState): UsurpState {
  if (s.picked === null || isLast(s)) return s;
  return { ...s, i: s.i + 1, lit: false, picked: null };
}
