import { describe, expect, it } from 'vitest';
import { assetById, placeById, regionById } from '../data/content';
import { MEMORY_MAX, recapStops, routeXY } from './recapData';

describe('recap stops', () => {
  it('reference real itinerary places, regions and photos', () => {
    for (const s of recapStops) {
      expect(regionById.get(s.id), s.id).toBeTruthy();
      for (const id of [s.anchorId, ...s.via]) expect(placeById.get(id)?.onItinerary, id).toBe(true);
      expect(assetById.get(s.assetId), s.assetId).toBeTruthy();
      expect([...s.memory].length).toBeLessThanOrEqual(MEMORY_MAX);
    }
  });
  it('follow the region order', () => {
    const orders = recapStops.map((s) => regionById.get(s.id)!.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });
  it('route includes every stop and the via points', () => {
    const { route, dots } = routeXY(([x, y]) => [x, y]);
    expect(dots).toHaveLength(recapStops.length);
    expect(route).toHaveLength(recapStops.length + recapStops.slice(0, -1).reduce((n, s) => n + s.via.length, 0));
  });
});
