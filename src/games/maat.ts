/** 心臟秤羽毛: answer questions; every wrong answer makes the heart heavier than Ma'at's feather. */
import { shuffle } from './memory';

export const ROUND = 8;
/** Wrong answers that tip the scale all the way: Ammit eats the heart. */
export const MAX_WRONG = 3;

export interface MaatState {
  /** Question indexes for this round. */
  order: number[];
  i: number;
  wrong: number;
  right: number;
  /** Choice picked for the current question, or null while answering. */
  picked: number | null;
  /** Right/wrong per answered question. */
  results: boolean[];
}

export function newRound(bankSize: number, rand: () => number = Math.random): MaatState {
  const order = shuffle(
    Array.from({ length: bankSize }, (_, k) => k),
    rand,
  ).slice(0, Math.min(ROUND, bankSize));
  return { order, i: 0, wrong: 0, right: 0, picked: null, results: [] };
}

export function answer(s: MaatState, choice: number, correct: number): MaatState {
  if (s.picked !== null || status(s) !== 'playing') return s;
  const ok = choice === correct;
  return { ...s, picked: choice, wrong: s.wrong + (ok ? 0 : 1), right: s.right + (ok ? 1 : 0), results: [...s.results, ok] };
}

export function next(s: MaatState): MaatState {
  if (s.picked === null) return s;
  return { ...s, i: s.i + 1, picked: null };
}

export type MaatStatus = 'playing' | 'eaten' | 'passed';
export function status(s: MaatState): MaatStatus {
  // The verdict shows once the player moves on from the last answer.
  if (s.wrong >= MAX_WRONG && s.picked === null) return 'eaten';
  if (s.i >= s.order.length) return 'passed';
  return 'playing';
}

/** Scale tilt in degrees: positive = heart side down. */
export const tilt = (wrong: number) => Math.min(wrong, MAX_WRONG) * 8;
