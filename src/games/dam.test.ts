import { describe, expect, it } from 'vitest';
import { CAPACITY, DEAD, NATURAL, NEED, simulateDam, START_STORAGE } from './dam';

describe('dam model', () => {
  it('the reference figures add up', () => {
    expect(NATURAL.reduce((a, b) => a + b, 0)).toBe(840);
    expect(NEED.reduce((a, b) => a + b, 0)).toBe(555);
  });

  it('without a dam the river floods every summer and runs thin in spring', () => {
    const r = simulateDam(555, false);
    expect(r.verdict).toBe('natural');
    expect(r.floodMonths).toBeGreaterThanOrEqual(8);
    expect(r.shortMonths).toBeGreaterThan(0);
    expect(r.months.every((m) => m.storage === 0)).toBe(true);
  });

  it('releasing about the downstream need carries the farms through the drought', () => {
    const r = simulateDam(555);
    expect(r.verdict).toBe('ok');
    expect(r.months.every((m) => m.storage >= DEAD && m.storage <= CAPACITY)).toBe(true);
    expect(r.minStorage).toBeLessThan(START_STORAGE);
  });

  it('releasing too little leaves the farms short even with a full lake', () => {
    const r = simulateDam(400);
    expect(r.verdict).toBe('short');
    expect(r.minStorage).toBeGreaterThan(900);
  });

  it('releasing too much empties the lake in the drought years', () => {
    const r = simulateDam(800);
    expect(r.verdict).toBe('empty');
    expect(r.minStorage).toBeCloseTo(DEAD, 6);
    const firstEmpty = r.months.find((m) => m.status === 'empty')!;
    expect(firstEmpty.year).toBeGreaterThan(0);
  });

  it('keeps the water balance', () => {
    const r = simulateDam(600);
    const inflow = r.months.reduce((s, m) => s + m.inflow, 0);
    const out = r.months.reduce((s, m) => s + m.outflow, 0);
    expect(START_STORAGE + inflow - out - r.evaporated).toBeCloseTo(r.months.at(-1)!.storage, 6);
  });
});
