import { useEffect, useState } from 'react';
import { OutLink } from '../../app/OutLink';
import {
  BEAUTY,
  PIECES,
  REBIRTH,
  SQUARES,
  WATER,
  applyMove,
  cell,
  chooseMove,
  extraTurn,
  initialState,
  legalMoves,
  moveFor,
  nextTurn,
  randomSticks,
  throwFromSticks,
  winner,
  type Move,
  type SenetState,
  type Side,
} from '../../games/senet';
import pages from '../Pages.module.css';
import { GameHead } from './GameHead';
import styles from './Games.module.css';

const MARKS: Record<number, string> = {
  [REBIRTH]: '☥',
  [BEAUTY]: '美',
  [WATER]: '🌊',
  27: 'Ⅲ',
  28: 'Ⅱ',
  29: 'Ⅰ',
};
const NAMES: Record<number, string> = {
  [REBIRTH]: '重生之屋',
  [BEAUTY]: '美麗之屋',
  [WATER]: '水之屋',
  27: '三真理之屋',
  28: '雙神之屋',
  29: '太陽之屋',
};

/** Squares in drawing order (row by row, left to right). */
const drawOrder = Array.from({ length: SQUARES }, (_, i) => i).sort((a, b) => {
  const ca = cell(a);
  const cb = cell(b);
  return ca.row - cb.row || ca.col - cb.col;
});

const DELAY = 750;

type Mode = 'cpu' | 'duo';
const MODE_KEY = 'travelmap-senet-mode';
const NAMES_BY_MODE: Record<Mode, Record<Side, string>> = {
  cpu: { me: '你', cpu: '電腦' },
  duo: { me: '金方', cpu: '藍方' },
};
function readMode(): Mode {
  try {
    return localStorage.getItem(MODE_KEY) === 'duo' ? 'duo' : 'cpu';
  } catch {
    return 'cpu';
  }
}

function describe(m: Move, who: string): string {
  if (m.land === 30) return `${who}有一顆棋子離開棋盤！`;
  if (m.water) return `${who}掉進水之屋，回到第 ${m.land + 1} 格`;
  if (m.swap) return `${who}和對方換了位置！`;
  return '';
}

export function SenetGame() {
  const [mode, setMode] = useState<Mode>(readMode);
  const [s, setS] = useState<SenetState>(initialState);
  const [sticks, setSticks] = useState<boolean[] | null>(null);
  const [roll, setRoll] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [last, setLast] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const win = winner(s);
  const name = NAMES_BY_MODE[mode];
  const human = mode === 'duo' || s.turn === 'me';
  const moves = roll !== null && human ? legalMoves(s, roll) : [];
  const movable = new Set(moves.map((m) => m.from));

  const endTurn = (state: SenetState, r: number) => {
    setS(nextTurn(state, r));
    setRoll(null);
    setPick(null);
  };

  const play = (m: Move, r: number, who: string) => {
    const after = applyMove(s, m);
    setLast(m.land < SQUARES ? m.land : null);
    const note = describe(m, who);
    setMsg(note || (extraTurn(r) && !winner(after) ? `擲出 ${r}，再擲一次` : ''));
    endTurn(after, r);
  };

  const throwSticks = () => {
    const st = randomSticks();
    const r = throwFromSticks(st);
    setSticks(st);
    setRoll(r);
    if (!legalMoves(s, r).length) {
      setMsg(`${name[s.turn]}擲出 ${r}，沒有棋子能走`);
      setTimeout(() => endTurn(s, r), DELAY);
    } else setMsg(extraTurn(r) ? `擲出 ${r}，走完可以再擲` : '');
  };

  // Computer turn: throw, pause, move, repeat while it earns extra throws.
  useEffect(() => {
    if (win || mode !== 'cpu' || s.turn !== 'cpu') return;
    if (roll === null) {
      const t = setTimeout(() => {
        const st = randomSticks();
        setSticks(st);
        setRoll(throwFromSticks(st));
      }, DELAY);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      const m = chooseMove(s, roll);
      if (m) play(m, roll, '電腦');
      else {
        setMsg(`電腦擲出 ${roll}，沒棋可走`);
        endTurn(s, roll);
      }
    }, DELAY);
    return () => clearTimeout(t);
    // play/endTurn are recreated each render but only read the current state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, roll, win, mode]);

  const tapSquare = (i: number) => {
    if (!human || roll === null) return;
    if (!movable.has(i)) return setPick(null);
    const m = moveFor(s, i, roll)!;
    play(m, roll, name[s.turn]);
  };

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* private mode */
    }
    restart();
  };

  const restart = () => {
    setS(initialState());
    setRoll(null);
    setSticks(null);
    setMsg('');
    setLast(null);
    setPick(null);
  };

  const status = win
    ? mode === 'cpu' && win === 'cpu'
      ? '電腦贏了'
      : `🎉 ${name[win]}贏了！`
    : !human
      ? roll === null
        ? '電腦擲棒中…'
        : `電腦擲出 ${roll}`
      : roll === null
        ? `輪到${name[s.turn]}`
        : movable.size
          ? mode === 'duo'
            ? `${name[s.turn]}：點發亮的棋子`
            : '點一顆發亮的棋子'
          : '';
  const target = pick !== null && roll !== null ? moveFor(s, pick, roll)?.land : undefined;

  return (
    <div>
      <GameHead id="senet" />

      <div className={styles.modes} role="group" aria-label="對手">
        {(['cpu', 'duo'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={`${styles.mode} ${mode === m ? styles.modeOn : ''}`}
            aria-pressed={mode === m}
            onClick={() => switchMode(m)}
          >
            {m === 'cpu' ? '🤖 對電腦' : '👥 兩人'}
          </button>
        ))}
      </div>

      <div className={styles.tally}>
        {(['me', 'cpu'] as const).map((side) => (
          <span key={side} className={!win && s.turn === side ? styles.tallyOn : ''}>
            <span className={`${styles.piece} ${side === 'me' ? styles.pieceMe : styles.pieceCpu} ${styles.tallyPiece}`} />
            {name[side]} 已離開 {s.off[side]}/{PIECES}
          </span>
        ))}
      </div>

      <div className={styles.board} role="grid" aria-label="塞尼特棋盤">
        {drawOrder.map((i) => {
          const who = s.board[i];
          const can = movable.has(i);
          return (
            <button
              key={i}
              type="button"
              className={`${styles.sq} ${MARKS[i] ? styles.sqSpecial : ''} ${can ? styles.can : ''} ${target === i ? styles.target : ''} ${last === i && !can ? styles.last : ''}`}
              aria-label={`第 ${i + 1} 格${NAMES[i] ? ` ${NAMES[i]}` : ''}${who ? `，${name[who]}的棋` : ''}`}
              disabled={!can}
              onPointerEnter={() => can && setPick(i)}
              onClick={() => tapSquare(i)}
            >
              {MARKS[i] && <span className={styles.mark}>{MARKS[i]}</span>}
              {who && <span className={`${styles.piece} ${who === 'me' ? styles.pieceMe : styles.pieceCpu}`} />}
            </button>
          );
        })}
      </div>

      <div className={styles.row}>
        <span className={styles.sticks} aria-label={sticks ? `擲棒：${sticks.filter(Boolean).length} 根白面朝上` : '擲棒'}>
          {(sticks ?? [true, false, true, false]).map((l, k) => (
            <span key={k} className={`${styles.stick} ${l ? styles.stickLight : styles.stickDark}`} />
          ))}
        </span>
        <span className={styles.roll}>{roll ?? ''}</span>
        <span className={styles.status} aria-live="polite">
          <strong>{status}</strong>
          {msg && (
            <>
              <br />
              <span className={pages.small}>{msg}</span>
            </>
          )}
        </span>
        {win ? (
          <button type="button" className={pages.primary} onClick={restart}>
            再下一盤
          </button>
        ) : (
          <button type="button" className={pages.primary} disabled={!human || roll !== null} onClick={throwSticks}>
            擲棒
          </button>
        )}
      </div>

      <details className={styles.rules}>
        <summary>規則</summary>
        <ul>
          <li>目標：先讓自己 5 顆棋子全部走完 30 格、離開棋盤。路線像蛇：第一排往右、第二排往左、第三排再往右。</li>
          <li>擲 4 根棒子，數白面朝上的根數就是步數；全部黑面朝上算 5。擲出 1、4、5 可以再擲一次。</li>
          <li>不能停在自己的棋子上。停到對方單獨一顆棋子上，就和它交換位置。</li>
          <li>兩顆相連的棋子互相保護，不能被換；三顆連成一排，對方不能越過。</li>
          <li>☥ 第 15 格「重生之屋」、第 26 格「美麗之屋」和最後三格是安全格，不會被換走。</li>
          <li>每顆棋子都必須剛好停在第 26 格「美」，才能繼續往前。</li>
          <li>🌊 第 27 格是「水之屋」：掉進去會被沖回第 15 格。</li>
          <li>離開棋盤要剛好走出第 30 格：從 26 格要擲 5，Ⅲ 要 3、Ⅱ 要 2、Ⅰ 要 1。</li>
          <li>沒有棋子能走時，這一擲就作廢。</li>
          <li>「👥 兩人」模式：兩個人用同一支手機輪流擲棒、走棋。</li>
          <li className={pages.small}>
            塞尼特的原始規則早已失傳，這裡用的是現代學者（Kendall、Bell）重建的玩法簡化版。圖坦卡門墓裡也出土過棋盤：
            <OutLink to="/collection/tut-senet">🏛️ 塞尼特棋盤</OutLink>
          </li>
        </ul>
      </details>
    </div>
  );
}
