import { describe, expect, it } from 'vitest';
import { PARADE, paradeDeck, paradeDone, place, startParade } from './parade';

describe('golden parade order', () => {
  it('accepts rulers only in parade order', () => {
    let s = place(startParade(), 'ramesses2');
    expect(s.placed).toEqual([]);
    expect(s.wrong).toBe('ramesses2');
    for (const r of PARADE) s = place(s, r.id);
    expect(paradeDone(s)).toBe(true);
    expect(s.mistakes).toBe(1);
  });
  it('starts with Seqenenre and ends with Ramesses IX', () => {
    expect(PARADE[0].id).toBe('seqenenre');
    expect(PARADE[PARADE.length - 1].id).toBe('ramesses9');
  });
  it('deck is shuffled but complete', () => {
    const d = paradeDeck();
    expect(new Set(d.map((r) => r.id)).size).toBe(PARADE.length);
    expect(d.map((r) => r.id)).not.toEqual(PARADE.map((r) => r.id));
  });
});
