import { describe, expect, it } from 'vitest';
import { maatQuestions } from './maatData';
import { resolveDayLink } from './dayLinks';

describe('maat questions', () => {
  it('have 4 distinct options, a valid answer and working links', () => {
    expect(maatQuestions.length).toBeGreaterThanOrEqual(20);
    for (const q of maatQuestions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBeTruthy();
      if (q.link) expect(resolveDayLink(q.link), `${q.q} → ${q.link.id}`).toBeTruthy();
    }
  });
});
