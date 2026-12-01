import { describe, expect, it } from 'vitest';
import { START, STAT_MAX, STAT_MIN, choose, endingFor, isOver, newLife, next, type Ending } from './lives';

const e = (id: string, more: Partial<Ending> = {}): Ending => ({ id, icon: '', title: '', text: '', ...more });
const endings = [e('a', { flag: 'x', min: { wish: 4 } }), e('b', { min: { family: 4 } }), e('c')];
const fails = { food: e('starve'), family: e('alone') };
const never = () => 0.99;
const always = () => 0;

describe('lives model', () => {
  it('draws one alternative per slot', () => {
    const s = newLife([1, 2, 3], () => 0.99);
    expect(s.picks).toEqual([0, 1, 2]);
    expect(s.stats).toEqual(START);
  });
  it('applies pressure and effects once, clamps, records flags and deltas', () => {
    let s = newLife([1, 1]);
    s = choose(s, 1, { label: '', result: '', effects: { wish: 9 }, flag: 'x' }, { family: -1 }, never);
    expect(s.stats).toEqual({ ...START, wish: STAT_MAX, family: START.family - 1 });
    expect(s.delta).toEqual({ wish: STAT_MAX - START.wish, family: -1 });
    expect(s.flags).toEqual(['x']);
    expect(s.failed).toBeNull();
    expect(choose(s, 0, { label: '', result: '', effects: { family: 1 } })).toBe(s);
    s = next(s);
    expect(s.i).toBe(1);
    expect(s.chosen).toBeNull();
    expect(next(s)).toBe(s);
    expect(isOver(next(choose(s, 0, { label: '', result: '' })), 2)).toBe(true);
  });
  it('rolls the risk', () => {
    const c = { label: '', result: '', effects: { food: 1 }, risk: { chance: 0.5, text: '', effects: { food: -2 } } };
    expect(choose(newLife([1]), 0, c, {}, never)).toMatchObject({ mishap: false, stats: { food: START.food + 1 } });
    expect(choose(newLife([1]), 0, c, {}, always)).toMatchObject({ mishap: true, stats: { food: START.food - 1 } });
  });
  it('ends the life early when a vital meter hits zero, but not for ⭐', () => {
    let s = choose(newLife([1, 1, 1]), 0, { label: '', result: '', effects: { wish: -9 } }, {}, never);
    expect(s.stats.wish).toBe(STAT_MIN);
    expect(s.failed).toBeNull();
    s = choose(next(s), 0, { label: '', result: '' }, { food: -9 }, never);
    expect(s.failed).toBe('food');
    expect(isOver(s, 3)).toBe(false); // still showing the result
    s = next(s);
    expect(isOver(s, 3)).toBe(true);
    expect(endingFor(endings, s, fails).id).toBe('starve');
  });
  it('picks the first ending whose conditions hold', () => {
    expect(endingFor(endings, { stats: { food: 3, family: 3, wish: 5 }, flags: ['x'] }).id).toBe('a');
    expect(endingFor(endings, { stats: { food: 3, family: 4, wish: 5 }, flags: [] }).id).toBe('b');
    expect(endingFor(endings, { stats: START, flags: [] }).id).toBe('c');
  });
});
