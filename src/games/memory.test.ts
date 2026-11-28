import { describe, expect, it } from 'vitest';
import { deal, done, flip, newGame, settle, stars } from './memory';

const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};

describe('memory', () => {
  it('deals a picture card and a name card per deity', () => {
    const cards = deal(['ra', 'isis', 'horus', 'seth'], 3, seq([0.1, 0.7, 0.3, 0.9, 0.5]));
    expect(cards).toHaveLength(6);
    const ids = new Set(cards.map((c) => c.deityId));
    expect(ids.size).toBe(3);
    for (const id of ids) expect(cards.filter((c) => c.deityId === id).map((c) => c.face).sort()).toEqual(['name', 'pic']);
  });

  it('matches pairs, flips back mismatches and finishes', () => {
    const cards = [
      { key: 'a1', deityId: 'a', face: 'pic' as const },
      { key: 'b1', deityId: 'b', face: 'pic' as const },
      { key: 'a2', deityId: 'a', face: 'name' as const },
      { key: 'b2', deityId: 'b', face: 'name' as const },
    ];
    let s = newGame(cards);
    s = flip(s, 0);
    s = flip(s, 1);
    expect(s.up).toEqual([0, 1]);
    expect(flip(s, 2)).toBe(s); // third flip ignored until settled
    s = settle(s);
    expect(s.up).toEqual([]);
    s = flip(flip(s, 0), 2);
    expect(s.matched.has('a')).toBe(true);
    expect(flip(s, 0)).toBe(s); // matched cards stay put
    s = flip(flip(s, 1), 3);
    expect(done(s)).toBe(true);
    expect(s.moves).toBe(3);
  });

  it('gives fewer stars for more moves', () => {
    expect(stars(6, 6)).toBe(3);
    expect(stars(12, 6)).toBe(2);
    expect(stars(30, 6)).toBe(1);
  });
});
