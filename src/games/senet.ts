/**
 * 塞尼特棋 Senet — a playable reconstruction (the original rules are lost).
 * Based on the widely used Kendall/Bell style rules, simplified:
 * - 30 squares, path snakes in 3 rows of 10. Index 0..29 (square 1..30).
 * - Each side has 5 pieces, starting alternately on squares 1–10.
 * - Throw 4 two-coloured sticks: number of light sides up (0 light = 5).
 * - Throws 1, 4 and 5 give another throw; 2 and 3 end the turn.
 * - A piece cannot land on its own piece. Landing on a lone enemy swaps the two.
 *   Two enemy pieces side by side protect each other; three in a row cannot be passed.
 * - Every piece must stop exactly on square 26 (美麗之屋) before going further.
 * - Square 27 (水之屋) sends a piece back to square 15 (重生之屋).
 * - A piece leaves the board when it moves exactly one step past square 30
 *   (26 needs a 5, 28 a 3, 29 a 2, 30 a 1).
 * - Squares 15, 26, 28, 29, 30 are safe: pieces there cannot be swapped.
 */

export type Side = 'me' | 'cpu';
export const PIECES = 5;
export const SQUARES = 30;
export const OFF = 30;
export const REBIRTH = 14; // square 15
export const BEAUTY = 25; // square 26
export const WATER = 26; // square 27
export const SAFE = new Set([REBIRTH, BEAUTY, 27, 28, 29]);

export interface SenetState {
  /** board[i] = which side occupies square i, or null. */
  board: (Side | null)[];
  off: Record<Side, number>;
  turn: Side;
}

export function initialState(): SenetState {
  const board: (Side | null)[] = Array(SQUARES).fill(null);
  for (let i = 0; i < 10; i++) board[i] = i % 2 === 0 ? 'me' : 'cpu';
  return { board, off: { me: 0, cpu: 0 }, turn: 'me' };
}

/** Throw from 4 sticks (each light side up with p = 1/2). */
export function throwFromSticks(sticks: boolean[]): number {
  const light = sticks.filter(Boolean).length;
  return light === 0 ? 5 : light;
}
export function randomSticks(rand: () => number = Math.random): boolean[] {
  return [0, 1, 2, 3].map(() => rand() < 0.5);
}
export const extraTurn = (roll: number) => roll === 1 || roll === 4 || roll === 5;

export const other = (s: Side): Side => (s === 'me' ? 'cpu' : 'me');

/** Enemy piece at i is protected by an adjacent enemy piece. */
function guarded(board: (Side | null)[], i: number, side: Side) {
  return board[i - 1] === side || board[i + 1] === side;
}

export interface Move {
  from: number;
  /** Destination index, or OFF when bearing off. */
  to: number;
  /** Final resting square after the water penalty (equals `to` otherwise). */
  land: number;
  swap: boolean;
  water: boolean;
}

/** Square a piece is sent to from the water: 15, or the nearest free square behind it. */
function rebirthSquare(board: (Side | null)[]): number {
  for (let i = REBIRTH; i >= 0; i--) if (board[i] === null) return i;
  return 0;
}

export function moveFor(s: SenetState, from: number, roll: number): Move | null {
  const side = s.board[from];
  if (side !== s.turn) return null;
  const to = from + roll;
  // Must stop on 26 first.
  if (from < BEAUTY && to > BEAUTY) return null;
  if (to === OFF) return { from, to: OFF, land: OFF, swap: false, water: false };
  if (to > OFF) return null;
  // A wall of 3 enemy pieces cannot be passed.
  const enemy = other(side);
  for (let i = from + 1; i + 2 < to; i++)
    if (s.board[i] === enemy && s.board[i + 1] === enemy && s.board[i + 2] === enemy) return null;
  const at = s.board[to];
  if (at === side) return null;
  let swap = false;
  if (at === enemy) {
    if (SAFE.has(to) || guarded(s.board, to, enemy)) return null;
    swap = true;
  }
  if (to === WATER) {
    const b = s.board.slice();
    b[from] = swap ? enemy : null;
    b[to] = null;
    return { from, to, land: rebirthSquare(b), swap, water: true };
  }
  return { from, to, land: to, swap, water: false };
}

export function legalMoves(s: SenetState, roll: number): Move[] {
  const out: Move[] = [];
  for (let i = 0; i < SQUARES; i++) {
    const m = moveFor(s, i, roll);
    if (m) out.push(m);
  }
  return out;
}

export function applyMove(s: SenetState, m: Move): SenetState {
  const board = s.board.slice();
  const side = board[m.from]!;
  const off = { ...s.off };
  board[m.from] = null;
  if (m.to === OFF) off[side]++;
  else {
    if (m.swap) board[m.from] = other(side);
    if (m.water) {
      board[m.to] = null;
      board[rebirthSquare(board)] = side;
    } else board[m.to] = side;
  }
  return { board, off, turn: s.turn };
}

/** After a move (or no move), whose turn is it? */
export const nextTurn = (s: SenetState, roll: number): SenetState =>
  extraTurn(roll) ? s : { ...s, turn: other(s.turn) };

export const winner = (s: SenetState): Side | null =>
  s.off.me >= PIECES ? 'me' : s.off.cpu >= PIECES ? 'cpu' : null;

/** Simple greedy computer player. */
export function scoreMove(s: SenetState, m: Move): number {
  const side = s.board[m.from]!;
  let v = 0;
  if (m.to === OFF) v += 100;
  else v += (m.land - m.from) * 2;
  if (m.water) v -= 40;
  if (m.swap) v += 25 + m.from; // knocking back an advanced piece is worth more
  if (m.land === BEAUTY) v += 15;
  if (SAFE.has(m.land) && m.to !== OFF) v += 6;
  const after = applyMove(s, m);
  if (m.to !== OFF && !m.water && guarded(after.board, m.land, side)) v += 5;
  // Leaving a lone piece right in front of the enemy is risky.
  if (m.to !== OFF && !SAFE.has(m.land) && !guarded(after.board, m.land, side)) {
    const enemy = other(side);
    for (let d = 1; d <= 5; d++) if (after.board[m.land - d] === enemy) v -= 3;
  }
  return v;
}

export function chooseMove(s: SenetState, roll: number): Move | null {
  const moves = legalMoves(s, roll);
  if (!moves.length) return null;
  return moves.reduce((best, m) => (scoreMove(s, m) > scoreMove(s, best) ? m : best));
}

/** Row/column of a square on the drawn board (rows snake: → ← →). */
export function cell(i: number): { row: number; col: number } {
  const row = Math.floor(i / 10);
  const k = i % 10;
  return { row, col: row === 1 ? 9 - k : k };
}
