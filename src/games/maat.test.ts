import { describe, expect, it } from 'vitest';
import { MAX_WRONG, ROUND, answer, newRound, next, status, tilt } from './maat';

describe('maat quiz', () => {
  it('picks a round of distinct questions', () => {
    const s = newRound(30);
    expect(s.order).toHaveLength(ROUND);
    expect(new Set(s.order).size).toBe(ROUND);
  });

  it('three wrong answers feed the heart to Ammit', () => {
    let s = newRound(30);
    for (let k = 0; k < MAX_WRONG; k++) {
      expect(status(s)).toBe('playing');
      s = next(answer(s, 1, 0));
    }
    expect(status(s)).toBe('eaten');
    expect(tilt(s.wrong)).toBeGreaterThan(tilt(1));
  });

  it('passes after a round with few mistakes, ignoring double answers', () => {
    let s = newRound(30);
    s = answer(s, 2, 0);
    expect(answer(s, 0, 0)).toBe(s);
    s = next(s);
    while (status(s) === 'playing') s = next(answer(s, 0, 0));
    expect(status(s)).toBe('passed');
    expect(s.right).toBe(ROUND - 1);
    expect(s.wrong).toBe(1);
  });
});
