/** 神祇配對翻牌: each deity has a picture card and a name card; find the pairs. */

export interface MemoryCard {
  key: string;
  deityId: string;
  face: 'pic' | 'name';
}

export function shuffle<T>(xs: T[], rand: () => number = Math.random): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function deal(deityIds: string[], pairs: number, rand: () => number = Math.random): MemoryCard[] {
  const picked = shuffle(deityIds, rand).slice(0, pairs);
  const cards = picked.flatMap((id) => [
    { key: `${id}:pic`, deityId: id, face: 'pic' as const },
    { key: `${id}:name`, deityId: id, face: 'name' as const },
  ]);
  return shuffle(cards, rand);
}

export interface MemoryState {
  cards: MemoryCard[];
  /** Indexes currently face up and not yet matched (0–2). */
  up: number[];
  matched: Set<string>;
  moves: number;
}

export const newGame = (cards: MemoryCard[]): MemoryState => ({ cards, up: [], matched: new Set(), moves: 0 });

/** Flip card i. Returns the new state; when two unmatched cards are up the caller should `settle` after a pause. */
export function flip(s: MemoryState, i: number): MemoryState {
  const c = s.cards[i];
  if (!c || s.matched.has(c.deityId) || s.up.includes(i) || s.up.length >= 2) return s;
  const up = [...s.up, i];
  if (up.length < 2) return { ...s, up };
  const [a, b] = up.map((k) => s.cards[k]);
  const moves = s.moves + 1;
  if (a.deityId === b.deityId) return { ...s, up: [], matched: new Set([...s.matched, a.deityId]), moves };
  return { ...s, up, moves };
}

/** Turn a mismatched pair back down. */
export const settle = (s: MemoryState): MemoryState => (s.up.length === 2 ? { ...s, up: [] } : s);

export const done = (s: MemoryState) => s.matched.size * 2 === s.cards.length;

/** Stars: 3 for a near-perfect memory, fewer for many flips. */
export function stars(moves: number, pairs: number): number {
  if (moves <= pairs + 3) return 3;
  if (moves <= pairs * 2 + 2) return 2;
  return 1;
}
