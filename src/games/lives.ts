/** 三個埃及人的一生: a choice game. Three meters; hard times drain them, and if 🍞 or ❤️ hits zero the life ends early. */

export type StatKey = 'food' | 'family' | 'wish';
export type Stats = Record<StatKey, number>;

export const STAT_MIN = 0;
export const STAT_MAX = 5;
export const START: Stats = { food: 3, family: 3, wish: 3 };
/** Meters that end the life when they reach zero (⭐ can be empty without ending it). */
export const VITAL: StatKey[] = ['food', 'family'];

export interface Risk {
  /** 0–1 */
  chance: number;
  /** What went wrong (shown after the result). */
  text: string;
  effects: Partial<Stats>;
}

export interface Choice {
  /** Button text (≤ 12 字). */
  label: string;
  /** What happens (shown after picking). */
  result: string;
  effects?: Partial<Stats>;
  /** Set a story flag that an ending can look for. */
  flag?: string;
  /** Bad luck that may follow this choice. */
  risk?: Risk;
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
  /** The chosen option's risk came true. */
  mishap: boolean;
  /** A vital meter hit zero: the life is over. */
  failed: StatKey | null;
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
    mishap: false,
    failed: null,
  };
}

/** Pick choice k. The event's hardship (`pressure`) lands together with the choice. */
export function choose(s: LifeState, k: number, choice: Choice, pressure: Partial<Stats> = {}, rnd: () => number = Math.random): LifeState {
  if (s.chosen !== null || s.failed) return s;
  const mishap = !!choice.risk && rnd() < choice.risk.chance;
  const stats = { ...s.stats };
  for (const eff of [pressure, choice.effects ?? {}, mishap ? choice.risk!.effects : {}])
    for (const key of Object.keys(eff) as StatKey[]) stats[key] = clamp(stats[key] + (eff[key] ?? 0));
  const delta: Partial<Stats> = {};
  for (const key of Object.keys(stats) as StatKey[]) if (stats[key] !== s.stats[key]) delta[key] = stats[key] - s.stats[key];
  const flags = choice.flag && !s.flags.includes(choice.flag) ? [...s.flags, choice.flag] : s.flags;
  const failed = VITAL.find((key) => stats[key] <= STAT_MIN) ?? null;
  return { ...s, stats, flags, chosen: k, delta, mishap, failed };
}

export function next(s: LifeState): LifeState {
  if (s.chosen === null) return s;
  return { ...s, i: s.failed ? s.i : s.i + 1, chosen: null, delta: {}, mishap: false };
}

export const isOver = (s: LifeState, slots: number) => s.i >= slots || (s.failed !== null && s.chosen === null);

export function endingFor(
  endings: Ending[],
  s: Pick<LifeState, 'stats' | 'flags'> & { failed?: StatKey | null },
  fails?: Partial<Record<StatKey, Ending>>,
): Ending {
  if (s.failed && fails?.[s.failed]) return fails[s.failed]!;
  const ok = (e: Ending) =>
    (!e.flag || s.flags.includes(e.flag)) &&
    (Object.keys(e.min ?? {}) as StatKey[]).every((k) => s.stats[k] >= e.min![k]!) &&
    (Object.keys(e.max ?? {}) as StatKey[]).every((k) => s.stats[k] <= e.max![k]!);
  return endings.find(ok) ?? endings[endings.length - 1];
}
