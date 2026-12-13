import { describe, expect, it } from 'vitest';
import { EVO_STEPS, evoComplete, pickEvo, startEvo } from './pyramidEvo';
import { shuffled } from './mummy';

describe('pyramid evolution order', () => {
  it('accepts the tombs only from oldest to newest', () => {
    let s = pickEvo(startEvo(), 'khufu');
    expect(s.placed).toEqual([]);
    expect(s.wrong).toBe('khufu');
    for (const st of EVO_STEPS) s = pickEvo(s, st.id);
    expect(evoComplete(s)).toBe(true);
    expect(s.mistakes).toBe(1);
    expect(pickEvo(s, 'mastaba')).toBe(s);
  });
  it('starts with the mastaba and the Step Pyramid', () => {
    expect(EVO_STEPS.slice(0, 2).map((x) => x.id)).toEqual(['mastaba', 'step']);
  });
  it('shuffles the deck out of order', () => {
    const ids = shuffled(EVO_STEPS).map((x) => x.id);
    expect(new Set(ids).size).toBe(EVO_STEPS.length);
    expect(ids).not.toEqual(EVO_STEPS.map((x) => x.id));
  });
});
