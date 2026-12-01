import { describe, expect, it } from 'vitest';
import { lives, type Life } from './livesData';
import { lifeLinks } from './livesIndex';
import { resolveDayLink } from './dayLinks';
import { eras } from '../data/content';
import { choose, endingFor, isOver, newLife, next, type LifeState, type StatKey } from '../games/lives';
import { buildNavIndex, matches } from '../app/navIndex';

describe('三個埃及人的一生', () => {
  it('has 10 events per life with 2–3 short choices', () => {
    expect(lives).toHaveLength(3);
    for (const l of lives) {
      expect(l.slots).toHaveLength(10);
      expect(l.tag.length).toBeLessThanOrEqual(6);
      expect(l.wish.length).toBeLessThanOrEqual(4);
      expect(l.intro.length, l.intro).toBeLessThanOrEqual(40);
      for (const slot of l.slots) {
        expect(slot.length).toBeGreaterThanOrEqual(1);
        for (const ev of slot) {
          expect(ev.title.length, ev.title).toBeLessThanOrEqual(14);
          expect(ev.text.length, ev.text).toBeLessThanOrEqual(60);
          expect(ev.choices.length).toBeGreaterThanOrEqual(2);
          expect(ev.choices.length).toBeLessThanOrEqual(3);
          for (const c of ev.choices) expect(c.label.length, c.label).toBeLessThanOrEqual(12);
          expect((ev.links ?? []).length).toBeLessThanOrEqual(2);
          for (const lk of ev.links ?? []) expect(resolveDayLink(lk), `${ev.id}: ${lk.kind}:${lk.id}`).toBeDefined();
          expect(ev.fact?.sources.length ?? 1).toBeGreaterThan(0);
        }
      }
    }
  });
  it('uses unique ids and has a fallback ending', () => {
    const ids = lives.flatMap((l) => [...l.slots.flat().map((e) => e.id), ...l.endings.map((e) => e.id), l.fails.food.id, l.fails.family.id]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of lives) {
      const last = l.endings[l.endings.length - 1];
      expect(last.flag ?? last.min ?? last.max).toBeUndefined();
      for (const ev of l.slots.flat()) for (const c of ev.choices) if (c.risk) expect(c.risk.chance).toBeLessThanOrEqual(0.5);
    }
  });
  it('is neither too easy nor too hard, and every ending can happen', () => {
    let seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    type Ev = Life['slots'][number][number];
    const random = (_s: LifeState, ev: Ev) => Math.floor(rnd() * ev.choices.length);
    // A careful player keeps 🍞 and ❤️ up, counting the risks.
    const careful = (s: LifeState, ev: Ev) => {
      const score = (k: number) => {
        const c = ev.choices[k];
        const st = { ...s.stats };
        for (const eff of [ev.pressure ?? {}, c.effects ?? {}]) for (const [key, v] of Object.entries(eff)) st[key as StatKey] += v;
        const risk = Object.values(c.risk?.effects ?? {}).reduce((a, v) => a + v * c.risk!.chance, 0);
        return Math.min(st.food, st.family) * 10 + risk * 6 + st.wish;
      };
      return ev.choices.map((_, k) => k).reduce((a, b) => (score(b) > score(a) ? b : a));
    };
    const play = (l: Life, pick: (s: LifeState, ev: Ev) => number) => {
      let s = newLife(l.slots.map((x) => x.length), rnd);
      while (!isOver(s, l.slots.length)) {
        const ev = l.slots[s.i][s.picks[s.i]];
        const k = pick(s, ev);
        s = next(choose(s, k, ev.choices[k], ev.pressure, rnd));
      }
      return { failed: !!s.failed, ending: endingFor(l.endings, s, l.fails).id };
    };
    for (const l of lives) {
      const N = 3000;
      const reached = new Set<string>();
      let fail = 0;
      for (let r = 0; r < N; r++) {
        const g = play(l, random);
        reached.add(g.ending);
        if (g.failed) fail++;
      }
      expect([...reached].sort(), l.id).toEqual([...l.endings, l.fails.food, l.fails.family].map((e) => e.id).sort());
      // Picking at random fails often enough to matter…
      expect(fail / N, `${l.id} random`).toBeGreaterThan(0.2);
      expect(fail / N, `${l.id} random`).toBeLessThan(0.6);
      // …but a careful player almost always makes it.
      let carefulFail = 0;
      for (let r = 0; r < 500; r++) if (play(l, careful).failed) carefulFail++;
      expect(carefulFail / 500, `${l.id} careful`).toBeLessThan(0.05);
    }
  });
  it('matches the small link index and real timeline eras', () => {
    expect(lifeLinks).toEqual(lives.map((l) => ({ id: l.id, name: l.name, eraId: l.eraId })));
    for (const l of lives) expect(eras.some((e) => e.id === l.eraId), l.eraId).toBe(true);
  });
  it('is reachable from the nav search', () => {
    const items = buildNavIndex().flatMap((g) => g.sections.flatMap((s) => s.items));
    expect(items.filter((i) => matches(i, '納賽爾')).map((i) => i.to)).toContain('/games/lives');
  });
});
