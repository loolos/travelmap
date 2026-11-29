import { describe, expect, it } from 'vitest';
import { VALUE_SHARE, endings, goods, personas, prices, scene } from './bargain';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

describe('bargain scene', () => {
  it('has a range of common goods, each with several checks', () => {
    expect(goods.length).toBeGreaterThanOrEqual(10);
    expect(new Set(goods.map((g) => g.id)).size).toBe(goods.length);
    for (const g of goods) {
      expect(g.checks.length).toBeGreaterThanOrEqual(2);
      for (const c of g.checks) expect(c.info).toBeTruthy();
    }
  });

  for (const g of goods)
    it(`${g.name}: 200 random games are all well-formed`, () => {
      for (let s = 1; s <= 200; s++) {
        const rand = seeded(s * 7919);
        const p = prices(g, rand);
        expect(p.value).toBeGreaterThanOrEqual(g.fair[0]);
        expect(p.value).toBeLessThanOrEqual(g.fair[1]);
        // The real value is roughly 10–30% of the opening ask (rounding allowed).
        expect(p.value / p.open).toBeGreaterThan(VALUE_SHARE[0] * 0.75);
        expect(p.value / p.open).toBeLessThan(VALUE_SHARE[1] * 1.3);
        expect(p.insult).toBeLessThan(p.offer);
        expect(p.offer).toBeLessThan(p.deal);
        expect(p.deal).toBeLessThan(p.low);
        expect(p.low).toBeLessThan(p.high);
        expect(p.high).toBeLessThanOrEqual(p.walk);
        expect(p.walk).toBeLessThan(p.open);
        expect(p.other).toBeLessThan(p.walk);

        const { nodes } = scene(g, seeded(s));
        const ends = endings(nodes);
        for (const e of ends) {
          expect(nodes[e].grade).toBeDefined();
          expect(nodes[e].lesson).toBeTruthy();
        }
        expect(ends.some((e) => nodes[e].grade === 3)).toBe(true);
        for (const n of Object.values(nodes)) {
          expect(n.say).not.toMatch(/[{}]/);
          for (const c of n.choices ?? []) expect(c.label).not.toMatch(/[{}]/);
        }
      }
    });

  it('games differ: personas, checks and prices vary', () => {
    const g = goods[0];
    const runs = Array.from({ length: 40 }, (_, s) => scene(g, seeded(s + 1)));
    expect(new Set(runs.map((r) => r.persona.id)).size).toBe(personas.length);
    expect(new Set(runs.map((r) => r.check.ask)).size).toBe(g.checks.length);
    expect(new Set(runs.map((r) => r.prices.open)).size).toBeGreaterThan(3);
    expect(new Set(runs.map((r) => r.nodes.start.say)).size).toBeGreaterThan(10);
  });
});
