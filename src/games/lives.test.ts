import { describe, expect, it } from 'vitest';
import { START, STAT_MAX, STAT_MIN, choose, endingFor, isOver, newLife, next, type Ending } from './lives';

const endings: Ending[] = [
  { id: 'a', icon: '', title: '', text: '', flag: 'x', min: { wish: 4 } },
  { id: 'b', icon: '', title: '', text: '', min: { family: 4 } },
  { id: 'c', icon: '', title: '', text: '' },
];

describe('lives model', () => {
  it('draws one alternative per slot', () => {
    const s = newLife([1, 2, 3], () => 0.99);
    expect(s.picks).toEqual([0, 1, 2]);
    expect(s.stats).toEqual(START);
  });
  it('applies effects once, clamps, records flags and deltas', () => {
    let s = newLife([1, 1]);
    s = choose(s, 1, { label: '', result: '', effects: { wish: 9, food: -9 }, flag: 'x' });
    expect(s.stats.wish).toBe(STAT_MAX);
    expect(s.stats.food).toBe(STAT_MIN);
    expect(s.delta).toEqual({ wish: STAT_MAX - START.wish, food: STAT_MIN - START.food });
    expect(s.flags).toEqual(['x']);
    expect(choose(s, 0, { label: '', result: '', effects: { family: 1 } })).toBe(s);
    s = next(s);
    expect(s.i).toBe(1);
    expect(s.chosen).toBeNull();
    expect(next(s)).toBe(s);
    expect(isOver(next(choose(s, 0, { label: '', result: '' })), 2)).toBe(true);
  });
  it('picks the first ending whose conditions hold', () => {
    expect(endingFor(endings, { stats: { food: 3, family: 3, wish: 5 }, flags: ['x'] }).id).toBe('a');
    expect(endingFor(endings, { stats: { food: 3, family: 4, wish: 5 }, flags: [] }).id).toBe('b');
    expect(endingFor(endings, { stats: START, flags: [] }).id).toBe('c');
  });
});
