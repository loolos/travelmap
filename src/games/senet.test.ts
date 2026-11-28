import { describe, expect, it } from 'vitest';
import {
  BEAUTY,
  OFF,
  REBIRTH,
  WATER,
  applyMove,
  cell,
  chooseMove,
  extraTurn,
  initialState,
  legalMoves,
  moveFor,
  nextTurn,
  throwFromSticks,
  winner,
  type SenetState,
  type Side,
} from './senet';

const board = (pieces: Record<number, Side>, turn: Side = 'me'): SenetState => {
  const b: (Side | null)[] = Array(30).fill(null);
  for (const [k, v] of Object.entries(pieces)) b[+k] = v;
  return { board: b, off: { me: 0, cpu: 0 }, turn };
};

describe('senet', () => {
  it('starts with 5 pieces each on the first row', () => {
    const s = initialState();
    expect(s.board.filter((x) => x === 'me')).toHaveLength(5);
    expect(s.board.filter((x) => x === 'cpu')).toHaveLength(5);
    expect(s.board.slice(10).every((x) => x === null)).toBe(true);
  });

  it('counts light sticks, all dark = 5; 1/4/5 throw again', () => {
    expect(throwFromSticks([true, false, false, false])).toBe(1);
    expect(throwFromSticks([true, true, true, true])).toBe(4);
    expect(throwFromSticks([false, false, false, false])).toBe(5);
    expect([1, 2, 3, 4, 5].filter(extraTurn)).toEqual([1, 4, 5]);
  });

  it('swaps with a lone enemy but not a guarded pair', () => {
    const s = board({ 3: 'me', 5: 'cpu', 8: 'cpu', 9: 'cpu' });
    const m = moveFor(s, 3, 2)!;
    expect(m.swap).toBe(true);
    const after = applyMove(s, m);
    expect(after.board[5]).toBe('me');
    expect(after.board[3]).toBe('cpu');
    expect(moveFor(s, 3, 5)).toBeNull(); // 8 is guarded by 9
  });

  it('cannot land on its own piece or pass a wall of three', () => {
    const s = board({ 0: 'me', 2: 'me', 4: 'cpu', 5: 'cpu', 6: 'cpu' });
    expect(moveFor(s, 0, 2)).toBeNull();
    expect(moveFor(s, 2, 5)).toBeNull();
    expect(moveFor(s, 0, 3)).not.toBeNull();
  });

  it('must stop on square 26 and pieces there are safe', () => {
    const s = board({ 23: 'me', 25: 'cpu' });
    expect(moveFor(s, 23, 3)).toBeNull(); // would skip 26
    expect(moveFor(s, 23, 2)).toBeNull(); // 26 is safe
    const t = board({ 23: 'me' });
    expect(moveFor(t, 23, 2)!.to).toBe(BEAUTY);
  });

  it('the water sends a piece back to 15 (or the nearest free square behind)', () => {
    const s = board({ 25: 'me' });
    const m = moveFor(s, 25, 1)!;
    expect(m.water).toBe(true);
    expect(applyMove(s, m).board[REBIRTH]).toBe('me');
    expect(applyMove(s, m).board[WATER]).toBeNull();
    const t = board({ 25: 'me', 14: 'cpu', 13: 'cpu' });
    const after = applyMove(t, moveFor(t, 25, 1)!);
    expect(after.board[12]).toBe('me');
  });

  it('bears off with an exact throw', () => {
    expect(moveFor(board({ 25: 'me' }), 25, 5)!.to).toBe(OFF);
    expect(moveFor(board({ 27: 'me' }), 27, 3)!.to).toBe(OFF);
    expect(moveFor(board({ 29: 'me' }), 29, 1)!.to).toBe(OFF);
    expect(moveFor(board({ 29: 'me' }), 29, 2)).toBeNull();
    const s = { ...board({ 29: 'me' }), off: { me: 4, cpu: 0 } };
    expect(winner(applyMove(s, moveFor(s, 29, 1)!))).toBe('me');
  });

  it('only moves the side whose turn it is; turn passes on 2/3', () => {
    const s = initialState();
    expect(legalMoves(s, 2).every((m) => s.board[m.from] === 'me')).toBe(true);
    expect(nextTurn(s, 3).turn).toBe('cpu');
    expect(nextTurn(s, 4).turn).toBe('me');
  });

  it('computer prefers bearing off and captures over shuffling', () => {
    const s = board({ 25: 'cpu', 2: 'cpu' }, 'cpu');
    expect(chooseMove(s, 5)!.to).toBe(OFF);
    const t = board({ 10: 'cpu', 12: 'me', 1: 'cpu' }, 'cpu');
    expect(chooseMove(t, 2)!.swap).toBe(true);
    expect(chooseMove(board({ 25: 'cpu' }, 'cpu'), 2)!.to).toBe(27);
  });

  it('plays a full random game to the end', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let s = initialState();
    for (let turn = 0; turn < 5000 && !winner(s); turn++) {
      const roll = throwFromSticks([0, 1, 2, 3].map(() => rand() < 0.5));
      const m = chooseMove(s, roll);
      if (m) s = applyMove(s, m);
      s = nextTurn(s, roll);
    }
    expect(winner(s)).not.toBeNull();
  });

  it('draws the path as a snake', () => {
    expect(cell(0)).toEqual({ row: 0, col: 0 });
    expect(cell(10)).toEqual({ row: 1, col: 9 });
    expect(cell(29)).toEqual({ row: 2, col: 9 });
  });
});
