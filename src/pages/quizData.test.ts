import { describe, expect, it } from 'vitest';
import { QUIZ_ROUND, newQuiz, quizTitle, quizTitles } from './quizData';

/** Small seeded generator so failures are reproducible. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe('end-of-trip quiz', () => {
  it('draws a mixed round of distinct, well-formed questions', () => {
    for (let s = 1; s <= 200; s++) {
      const qs = newQuiz(seeded(s));
      expect(qs).toHaveLength(QUIZ_ROUND);
      expect(new Set(qs.map((q) => q.key)).size).toBe(QUIZ_ROUND);
      expect(new Set(qs.map((q) => q.cat)).size).toBeGreaterThanOrEqual(5);
      for (const q of qs) {
        expect(q.options.length, q.q).toBeGreaterThanOrEqual(3);
        expect(new Set(q.options).size, q.q).toBe(q.options.length);
        expect(q.answer, q.q).toBeGreaterThanOrEqual(0);
        expect(q.options[q.answer], q.q).toBeTruthy();
        expect(q.why, q.q).toBeTruthy();
        if (q.link) expect(q.link.to).toMatch(/^\//);
        if (['deity', 'artifact', 'food', 'place'].includes(q.cat)) expect(q.img?.src, q.q).toBeTruthy();
      }
    }
  });

  it('gives a title for every score', () => {
    expect(quizTitle(QUIZ_ROUND)).toBe(quizTitles[0]);
    expect(quizTitle(0)).toBe(quizTitles.at(-1));
    for (let r = 0; r <= QUIZ_ROUND; r++) expect(quizTitle(r)).toBeTruthy();
  });
});
