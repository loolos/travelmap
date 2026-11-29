import { describe, expect, it } from 'vitest';
import images from '../../scripts/commons-images.json';
import { CASES, isDone, light, next, pick, startUsurp } from './usurp';

describe('name usurpation cases', () => {
  it('every case has a valid answer and unique id', () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
    CASES.forEach((c) => expect(c.options[c.answer]).toBeDefined());
  });
  it('every case has a real photo listed for download', () => {
    const ids = new Set(images.images.map((e) => e.assetId));
    CASES.forEach((c) => expect(ids.has(c.photoId)).toBe(true));
  });
  it('needs the raking light before answering, and scores once', () => {
    let s = pick(startUsurp(), 0);
    expect(s.picked).toBeNull();
    s = pick(light(s), CASES[0].answer);
    s = pick(s, 1);
    expect(s.picked).toBe(CASES[0].answer);
    expect(s.score).toBe(1);
  });
  it('walks through all cases to the end', () => {
    let s = startUsurp();
    expect(next(s)).toBe(s);
    for (let i = 0; i < CASES.length; i++) {
      s = pick(light(s), 1);
      if (i < CASES.length - 1) s = next(s);
    }
    expect(isDone(s)).toBe(true);
    expect(s.score).toBe(0);
    expect(next(s)).toBe(s);
  });
});
