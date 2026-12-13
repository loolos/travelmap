/** 金字塔演化：從平頂的馬斯塔巴到胡夫大金字塔，依年代把六種墓排好。 */
export const EVO_STEPS = [
  {
    id: 'mastaba',
    label: '馬斯塔巴',
    year: '約前 3000 年起',
    /** Side profile in a 100×60 box (ground at y=58). */
    shape: 'M8,58 L14,40 L86,40 L92,58Z',
    text: '長方形、平頂、牆面微斜的泥磚墓，墓室挖在地底。阿拉伯語意思是「長板凳」。',
  },
  {
    id: 'step',
    label: '階梯金字塔',
    year: '約前 2670 年',
    shape: 'M14,58 L14,50 L20,50 L20,42 L26,42 L26,34 L32,34 L32,26 L38,26 L38,18 L44,18 L44,10 L56,10 L56,18 L62,18 L62,26 L68,26 L68,34 L74,34 L74,42 L80,42 L80,50 L86,50 L86,58Z',
    text: '左塞爾的建築師伊姆霍特普把六層越來越小的馬斯塔巴疊起來，全部用切好的石塊，是最早的大型石造建築。',
  },
  {
    id: 'meidum',
    label: '美杜姆',
    year: '約前 2600 年',
    shape: 'M6,58 L24,46 L36,46 L38,30 L42,30 L43,16 L57,16 L58,30 L62,30 L64,46 L76,46 L94,58Z',
    text: '想把階梯填平，變成光滑的斜面。外層後來崩塌，只剩中間的核心，看起來像一座塔。',
  },
  {
    id: 'bent',
    label: '彎曲金字塔',
    year: '約前 2600 年',
    shape: 'M8,58 L28,30 L50,8 L72,30 L92,58Z',
    text: '斯尼夫魯在達舒爾蓋的。下半段約 54° 太陡，牆裡出現裂縫，上半段改成約 43°，中間就「折」了一下。',
  },
  {
    id: 'red',
    label: '紅色金字塔',
    year: '約前 2590 年',
    shape: 'M4,58 L50,16 L96,58Z',
    text: '斯尼夫魯的下一座，從底到頂都用約 43° 的緩坡，是第一座真正光滑的金字塔。',
  },
  {
    id: 'khufu',
    label: '胡夫金字塔',
    year: '約前 2560 年',
    shape: 'M14,58 L50,4 L86,58Z',
    text: '斯尼夫魯的兒子胡夫把坡度提高到約 51.8°，蓋出最大的一座。',
  },
] as const;

export type EvoId = (typeof EVO_STEPS)[number]['id'];

export interface EvoState {
  placed: EvoId[];
  mistakes: number;
  wrong?: EvoId;
}

export const startEvo = (): EvoState => ({ placed: [], mistakes: 0 });

export function pickEvo(s: EvoState, id: EvoId): EvoState {
  if (s.placed.includes(id) || s.placed.length === EVO_STEPS.length) return s;
  const expected = EVO_STEPS[s.placed.length].id;
  return id === expected ? { placed: [...s.placed, id], mistakes: s.mistakes } : { ...s, mistakes: s.mistakes + 1, wrong: id };
}

export const evoComplete = (s: EvoState) => s.placed.length === EVO_STEPS.length;
