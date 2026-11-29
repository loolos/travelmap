import { describe, expect, it } from 'vitest';
import { endings, goods, prices, scene } from './bargain';

describe('bargain scene', () => {
  it('has a range of common goods', () => {
    expect(goods.length).toBeGreaterThanOrEqual(10);
    expect(new Set(goods.map((g) => g.id)).size).toBe(goods.length);
  });

  for (const g of goods)
    it(`${g.name}: every path ends graded, prices make sense`, () => {
      const nodes = scene(g);
      const ends = endings(nodes);
      expect(ends.length).toBeGreaterThan(5);
      for (const e of ends) {
        expect(nodes[e].grade).toBeDefined();
        expect(nodes[e].lesson).toBeTruthy();
      }
      expect(ends.some((e) => nodes[e].grade === 3)).toBe(true);
      const p = prices(g);
      expect(p.insult).toBeLessThan(p.offer);
      expect(p.offer).toBeLessThan(p.deal);
      expect(p.deal).toBeLessThan(p.low);
      expect(p.low).toBeLessThan(p.high);
      expect(p.high).toBeLessThanOrEqual(p.walk);
      expect(p.walk).toBeLessThan(p.open);
      // A great deal lands inside (or near) the guide range.
      expect(p.deal).toBeGreaterThanOrEqual(g.fair[0]);
      expect(p.deal).toBeLessThanOrEqual(g.fair[1]);
    });
});
