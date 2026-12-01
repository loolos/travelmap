/** 三個埃及人的一生: a gentle choice game. Three meters, no game over, endings picked from the meters and a few flags. */

export type StatKey = 'food' | 'family' | 'wish';
export type Stats = Record<StatKey, number>;

export const STAT_MIN = 1;
export const STAT_MAX = 5;
export const START: Stats = { food: 3, family: 3, wish: 3 };

export interface Choice {
  /** Button text (≤ 12 字). */
  label: string;
  /** What happens (shown after picking). */
  result: string;
  effects?: Partial<Stats>;
  /** Set a story flag that an ending can look for. */
  flag?: string;
}

export interface Ending {
  id: string;
  icon: string;
  title: string;
  text: string;
  /** All of these must hold. Omitted fields always pass; an ending with no conditions is the fallback. */
  min?: Partial<Stats>;
  max?: Partial<Stats>;
  flag?: string;
}

export interface LifeState {
  /** Index into each slot: which alternative was drawn for this playthrough. */
  picks: number[];
  i: number;
  stats: Stats;
  flags: string[];
  /** Choice index for the current event once picked, else null. */
  chosen: number | null;
  /** How the meters moved on the last pick (for the +1/−1 badges). */
  delta: Partial<Stats>;
}

const clamp = (v: number) => Math.min(STAT_MAX, Math.max(STAT_MIN, v));

/** Draw one alternative per slot. `slotSizes[k]` = how many alternatives slot k has. */
export function newLife(slotSizes: number[], rnd: () => number = Math.random): LifeState {
  return {
    picks: slotSizes.map((n) => Math.floor(rnd() * n) % n),
    i: 0,
    stats: { ...START },
    flags: [],
    chosen: null,
    delta: {},
  };
}

export function choose(s: LifeState, k: number, choice: Choice): LifeState {
  if (s.chosen !== null) return s;
  const stats = { ...s.stats };
  const delta: Partial<Stats> = {};
  for (const key of Object.keys(choice.effects ?? {}) as StatKey[]) {
    const before = stats[key];
    stats[key] = clamp(before + (choice.effects![key] ?? 0));
    if (stats[key] !== before) delta[key] = stats[key] - before;
  }
  const flags = choice.flag && !s.flags.includes(choice.flag) ? [...s.flags, choice.flag] : s.flags;
  return { ...s, stats, flags, chosen: k, delta };
}

export function next(s: LifeState): LifeState {
  if (s.chosen === null) return s;
  return { ...s, i: s.i + 1, chosen: null, delta: {} };
}

export const isOver = (s: LifeState, slots: number) => s.i >= slots;

export function endingFor(endings: Ending[], s: Pick<LifeState, 'stats' | 'flags'>): Ending {
  const ok = (e: Ending) =>
    (!e.flag || s.flags.includes(e.flag)) &&
    (Object.keys(e.min ?? {}) as StatKey[]).every((k) => s.stats[k] >= e.min![k]!) &&
    (Object.keys(e.max ?? {}) as StatKey[]).every((k) => s.stats[k] <= e.max![k]!);
  return endings.find(ok) ?? endings[endings.length - 1];
}
