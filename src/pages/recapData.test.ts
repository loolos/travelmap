import { describe, expect, it } from 'vitest';
import { assetById, placeById, places, regionById } from '../data/content';
import { MEMORY_MAX, km, recapStops, routePlaces, statsFor, stopKm, totalKm } from './recapData';

describe('recap stops', () => {
  it('reference real itinerary places of their own region, and real photos', () => {
    for (const s of recapStops) {
      expect(regionById.get(s.id), s.id).toBeTruthy();
      for (const id of s.placeIds) {
        expect(placeById.get(id)?.onItinerary, id).toBe(true);
        expect(placeById.get(id)?.regionId, id).toBe(s.id);
      }
      expect(assetById.get(s.assetId), s.assetId).toBeTruthy();
      expect([...s.memory].length).toBeLessThanOrEqual(MEMORY_MAX);
    }
  });
  it('cover every itinerary place exactly once', () => {
    const ids = routePlaces.map((r) => r.place.id);
    expect(new Set(ids).size).toBe(ids.length);
    const itinerary = places.filter((p) => p.onItinerary && recapStops.some((s) => s.id === p.regionId)).map((p) => p.id);
    expect([...ids].sort()).toEqual([...itinerary].sort());
  });
  it('follow the region order', () => {
    const orders = recapStops.map((s) => regionById.get(s.id)!.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });
  it('measures distances', () => {
    const d = km(placeById.get('aswan')!, placeById.get('luxor')!);
    expect(d).toBeGreaterThan(170);
    expect(d).toBeLessThan(200);
    expect(totalKm()).toBeCloseTo(recapStops.reduce((s, _, i) => s + stopKm(i), 0));
  });
  it('counts progress', () => {
    const giza = recapStops[0].placeIds.map((id) => placeById.get(id)!);
    const f = giza[1].findItems[0].id;
    const s = statsFor(giza, { opened: {}, visited: { gem: 1 }, found: { [f]: 1 }, deities: { ra: ['giza-khufu'], amun: ['karnak'] }, activities: {}, glyphs: {} });
    expect(s).toMatchObject({ places: giza.length, visited: 1, found: 1, deities: 1 });
  });
});
