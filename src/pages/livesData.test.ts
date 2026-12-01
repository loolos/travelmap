import { describe, expect, it } from 'vitest';
import { lives } from './livesData';
import { lifeLinks } from './livesIndex';
import { resolveDayLink } from './dayLinks';
import { eras } from '../data/content';
import { endingFor, START, type StatKey } from '../games/lives';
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
    const ids = lives.flatMap((l) => [...l.slots.flat().map((e) => e.id), ...l.endings.map((e) => e.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of lives) {
      const last = l.endings[l.endings.length - 1];
      expect(last.flag ?? last.min ?? last.max).toBeUndefined();
    }
  });
  it('every ending can be reached by some sequence of choices', () => {
    for (const l of lives) {
      const reached = new Set<string>();
      // Random walks over choices and alternatives are enough to cover these small trees.
      let seed = 1;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let run = 0; run < 3000; run++) {
        const stats = { ...START };
        const flags: string[] = [];
        for (const slot of l.slots) {
          const ev = slot[Math.floor(rnd() * slot.length)];
          const c = ev.choices[Math.floor(rnd() * ev.choices.length)];
          for (const [k, v] of Object.entries(c.effects ?? {})) stats[k as StatKey] = Math.min(5, Math.max(1, stats[k as StatKey] + v));
          if (c.flag) flags.push(c.flag);
        }
        reached.add(endingFor(l.endings, { stats, flags }).id);
      }
      expect([...reached].sort(), l.id).toEqual(l.endings.map((e) => e.id).sort());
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
