/**
 * 找圖坦卡門: Howard Carter's search and the slow opening of KV62 (1917–1925), simplified.
 * The tomb lay under the rubble of ancient workmen's huts below the tomb of Ramesses VI (KV9).
 */
export interface DigSpot {
  id: string;
  label: string;
  /** Map position in a 320×200 sketch. */
  x: number;
  y: number;
  result: string;
  clue?: boolean;
  tomb?: boolean;
}

export const SPOTS: DigSpot[] = [
  { id: 'kv57', label: '山谷西側', x: 52, y: 120, result: '挖到霍朗赫布的墓，但 1908 年就被人發現，裡面早被盜過。' },
  { id: 'kv54', label: '小岩坑', x: 104, y: 92, result: '這附近找過一個坑，陶罐和布條上寫著「圖坦卡門」。他一定葬在這座山谷！', clue: true },
  { id: 'bedrock', label: '山谷深處', x: 272, y: 100, result: '一路挖到岩盤，什麼也沒有。' },
  { id: 'rubble', label: '碎石堆', x: 232, y: 160, result: '只有以前挖墓丟出來的碎石。' },
  { id: 'kv9', label: '拉美西斯六世墓', x: 186, y: 104, result: '這座墓從古代就開著，大家都知道。但它下方有一片古代工人小屋……' },
  { id: 'huts', label: '工人小屋遺跡', x: 150, y: 150, result: '1922 年 11 月 4 日，小屋底下露出一級往下的石階！', tomb: true },
];

export const SEASONS = 5;

export interface DigState {
  dug: string[];
  found: boolean;
}

export const startDig = (): DigState => ({ dug: [], found: false });

export function dig(s: DigState, id: string): DigState {
  if (s.found || s.dug.includes(id)) return s;
  const spot = SPOTS.find((x) => x.id === id);
  if (!spot) return s;
  return { dug: [...s.dug, id], found: !!spot.tomb };
}

/** Seasons left before Lord Carnarvon's money runs out; the game grants one last season instead of failing. */
export const seasonsLeft = (s: DigState) => Math.max(0, SEASONS - s.dug.length);

/** Things in the antechamber, seen by candlelight through a small hole (26 Nov 1922). Positions in 320×200. */
export interface AnteThing {
  id: string;
  label: string;
  x: number;
  y: number;
  /** The guardians flank the sealed wall to the burial chamber: finding them ends the scene. */
  key?: boolean;
}

export const ANTE: AnteThing[] = [
  { id: 'couches', label: '動物頭的金床', x: 62, y: 104 },
  { id: 'throne', label: '黃金寶座', x: 138, y: 128 },
  { id: 'chariots', label: '拆開的戰車', x: 170, y: 60 },
  { id: 'boxes', label: '箱子和食物盒', x: 182, y: 160 },
  { id: 'guardians', label: '兩尊守門雕像', x: 254, y: 96, key: true },
];

/** Radius of the candle's light, in sketch units. */
export const LIGHT = 46;

/** Returns `found` plus every thing the candle at (x, y) lights up. */
export function shine(found: readonly string[], x: number, y: number): string[] {
  const hit = ANTE.filter((t) => !found.includes(t.id) && Math.hypot(t.x - x, t.y - y) <= LIGHT).map((t) => t.id);
  return hit.length ? [...found, ...hit] : [...found];
}

export const anteDone = (found: readonly string[]) => ANTE.filter((t) => t.key).every((t) => found.includes(t.id));

/** Layers of the burial chamber, opened from the outside in. */
export type LayerKind = 'wall' | 'shrine' | 'sarcophagus' | 'coffin' | 'mask';

export interface Layer {
  id: string;
  label: string;
  kind: LayerKind;
  date: string;
  text: string;
}

export const LAYERS: Layer[] = [
  { id: 'wall', label: '封住的牆', kind: 'wall', date: '1923.2.16', text: '牆上蓋滿封印。打通之後，眼前是一面金色的牆。' },
  { id: 'shrine1', label: '第 1 層木龕', kind: 'shrine', date: '1923.2', text: '最外層的鍍金木龕幾乎塞滿墓室，離牆只剩幾十公分。' },
  { id: 'shrine2', label: '第 2 層木龕', kind: 'shrine', date: '1923.2', text: '外面罩著綴金花的亞麻布。門上的繩結封印完好，盜墓賊沒進來過！' },
  { id: 'shrine3', label: '第 3 層木龕', kind: 'shrine', date: '1923–24', text: '裡面還有一層……' },
  { id: 'shrine4', label: '第 4 層木龕', kind: 'shrine', date: '1923–24', text: '第四層，最小的一座。光是拆這四層木龕就花了好幾個月。' },
  { id: 'sarcophagus', label: '石棺', kind: 'sarcophagus', date: '1924.2.12', text: '石英岩石棺，四個角刻著張開翅膀的女神：伊西斯、奈芙蒂斯、奈特、塞爾凱特。' },
  { id: 'coffin1', label: '第 1 層人形棺', kind: 'coffin', date: '1925.10', text: '第一層人形棺，鍍金木頭，長兩公尺多。' },
  { id: 'coffin2', label: '第 2 層人形棺', kind: 'coffin', date: '1925.10', text: '第二層，鍍金木頭鑲著彩色玻璃的羽毛紋。' },
  { id: 'coffin3', label: '第 3 層純金棺', kind: 'coffin', date: '1925.10.28', text: '第三層整具用純金打造，約 110 公斤。' },
  { id: 'mask', label: '黃金面具', kind: 'mask', date: '1925.10.28', text: '法老臉上戴著約 10 公斤的黃金面具，鑲著青金石和彩色玻璃。' },
];
