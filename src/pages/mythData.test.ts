import { describe, expect, it } from 'vitest';
import { activityById, deityById, placeById, places } from '../data/content';
import { myths, mythsForPlace } from './mythData';

describe('神話與小故事', () => {
  it('cast deities, places and activities exist', () => {
    for (const m of myths) {
      expect(m.panels.length, m.id).toBeGreaterThanOrEqual(4);
      for (const p of m.panels) for (const a of p.cast) if (typeof a === 'string') expect(deityById.has(a), `${m.id}: ${a}`).toBe(true);
      for (const id of m.placeIds) expect(placeById.has(id), `${m.id}: ${id}`).toBe(true);
      if (m.activityId) expect(activityById.has(m.activityId), m.id).toBe(true);
      else expect(m.placeIds.length, `${m.id} should hang off a place`).toBeGreaterThan(0);
    }
  });
  it('ids are unique and each place shows at most 2 stories', () => {
    expect(new Set(myths.map((m) => m.id)).size).toBe(myths.length);
    for (const p of places) expect(mythsForPlace(p.id).length, p.id).toBeLessThanOrEqual(2);
  });
  it('panels stay short (minimal text)', () => {
    for (const m of myths) for (const p of m.panels) expect([...p.caption].length, `${m.id}: ${p.caption}`).toBeLessThanOrEqual(90);
  });
});
