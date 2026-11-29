import { describe, expect, it } from 'vitest';
import { ANTE, anteDone, dig, LAYERS, seasonsLeft, shine, SPOTS, startDig } from './tut';

describe('tutankhamun dig', () => {
  it('only the huts hide the tomb', () => {
    expect(SPOTS.filter((s) => s.tomb).map((s) => s.id)).toEqual(['huts']);
    let s = dig(startDig(), 'kv57');
    expect(s.found).toBe(false);
    s = dig(s, 'huts');
    expect(s.found).toBe(true);
  });
  it('uses a season per new spot and ignores repeats and digs after the find', () => {
    let s = dig(startDig(), 'bedrock');
    s = dig(s, 'bedrock');
    expect(seasonsLeft(s)).toBe(4);
    s = dig(dig(s, 'huts'), 'rubble');
    expect(s.dug).toEqual(['bedrock', 'huts']);
  });
  it('the candle lights up nearby things and the scene ends at the guardians', () => {
    expect(shine([], 24, 176)).toEqual([]);
    const g = ANTE.find((a) => a.id === 'guardians')!;
    let seen = shine([], 62, 104);
    expect(seen).toContain('couches');
    expect(anteDone(seen)).toBe(false);
    seen = shine(seen, g.x, g.y);
    expect(anteDone(seen)).toBe(true);
    expect(shine(seen, g.x, g.y)).toEqual(seen);
  });
  it('opens from the sealed wall through four shrines and three coffins to the mask', () => {
    expect(LAYERS[0].kind).toBe('wall');
    expect(LAYERS.filter((l) => l.kind === 'shrine')).toHaveLength(4);
    expect(LAYERS.filter((l) => l.kind === 'coffin')).toHaveLength(3);
    expect(LAYERS.at(-1)?.id).toBe('mask');
  });
});
