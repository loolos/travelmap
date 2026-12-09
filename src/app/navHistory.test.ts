import { describe, expect, it } from 'vitest';
import { emptyHistory, step, sync, visit } from './navHistory';

const go = (...keys: string[]) => keys.reduce(visit, emptyHistory);

describe('nav history', () => {
  it('keeps at most 3 screens behind the current one', () => {
    const h = go('a', 'b', 'c', 'd', 'e');
    expect(h.entries).toEqual(['b', 'c', 'd', 'e']);
    let b = h;
    for (let i = 0; i < 5; i++) b = step(b, -1);
    expect(b.entries[b.index]).toBe('b');
  });
  it('goes back and forward, and a new visit drops forward entries', () => {
    let h = step(step(go('a', 'b', 'c'), -1), -1);
    expect(h.entries[h.index]).toBe('a');
    h = step(h, 1);
    expect(h.entries[h.index]).toBe('b');
    h = visit(h, 'x');
    expect(h.entries).toEqual(['a', 'b', 'x']);
    expect(step(h, 1)).toBe(h);
  });
  it('follows the browser back gesture', () => {
    const h = sync(go('a', 'b', 'c'), 'b');
    expect(h.index).toBe(1);
    expect(h.entries).toHaveLength(3);
  });
});
