import { describe, expect, it } from 'vitest';
import { goods, shelves } from '../games/bargain';
import { allNotes, goodsForNote, souvenirNoteId } from './souvenirs';

describe('紀念品圖鑑 ↔ 市集議價', () => {
  const cards = allNotes.filter((n) => n.regionId === 'souvenirs');
  it('every bargain good has a souvenir card on a known shelf', () => {
    for (const g of goods) {
      expect(cards.some((n) => n.id === souvenirNoteId(g))).toBe(true);
      expect(shelves).toContain(g.shelf);
    }
  });
  it('card ids are unique and every card sits on a shelf with a price', () => {
    expect(new Set(allNotes.map((n) => n.id)).size).toBe(allNotes.length);
    for (const n of cards) {
      expect(shelves as readonly string[]).toContain(n.area);
      expect(n.price).toBeTruthy();
    }
  });
  it('links back from cards to the game', () => {
    expect(goodsForNote('sv-karkade').map((g) => g.id)).toEqual(['spice', 'karkade']);
    expect(goodsForNote('sv-g-bastet').map((g) => g.id)).toEqual(['bastet']);
  });
});
