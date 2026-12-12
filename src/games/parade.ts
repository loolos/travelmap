import { shuffled } from './mummy';

/**
 * 法老金色遊行 (2021-04-03): 22 royal mummies moved from the Egyptian Museum to NMEC
 * in order of reign. Seven of them, in parade order, with a clue each.
 */
export const PARADE = [
  { id: 'seqenenre', name: '塞肯內拉・陶', icon: '⚔️', clue: '對抗西克索人戰死', text: '第 17 王朝，約前 1560 年。他死後兒子們趕走西克索人，新王國就此開始，所以他排第一。' },
  { id: 'hatshepsut', name: '哈特謝普蘇特', icon: '👸', clue: '新王國的女法老', text: '第 18 王朝，約前 1479 年即位。她和姪子圖特摩斯三世都在隊伍前段。' },
  { id: 'amenhotep3', name: '阿蒙霍特普三世', icon: '🗿', clue: '曼農巨像的主人', text: '第 18 王朝，約前 1390 年即位。緊跟在他後面的是王后泰伊。' },
  { id: 'seti1', name: '塞提一世', icon: '😌', clue: '拉美西斯二世的父親', text: '第 19 王朝，約前 1290 年即位。' },
  { id: 'ramesses2', name: '拉美西斯二世', icon: '👑', clue: '統治 66 年的大王', text: '第 19 王朝，約前 1279 年即位，活了九十歲左右。' },
  { id: 'ramesses3', name: '拉美西斯三世', icon: '🗡️', clue: '被後宮陰謀暗殺', text: '第 20 王朝，約前 1186 年即位，打退了「海上民族」。' },
  { id: 'ramesses9', name: '拉美西斯九世', icon: '🏁', clue: '隊伍最後一位', text: '第 20 王朝，約前 1129 年即位。他在位時帝王谷盜墓成風，留下了審問盜墓賊的紀錄。' },
] as const;

export type RulerId = (typeof PARADE)[number]['id'];

export interface ParadeState {
  placed: RulerId[];
  mistakes: number;
  wrong?: RulerId;
}

export const startParade = (): ParadeState => ({ placed: [], mistakes: 0 });

export function place(s: ParadeState, id: RulerId): ParadeState {
  if (s.placed.includes(id) || s.placed.length === PARADE.length) return s;
  return id === PARADE[s.placed.length].id
    ? { placed: [...s.placed, id], mistakes: s.mistakes }
    : { ...s, mistakes: s.mistakes + 1, wrong: id };
}

export const paradeDone = (s: ParadeState) => s.placed.length === PARADE.length;

export const paradeDeck = () => shuffled(PARADE, 11);
