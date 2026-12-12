export interface GameInfo {
  id: string;
  icon: string;
  name: string;
  tag: string;
  terms: string[];
}

/** Offline mini-games (all JS, no network needed). */
export const games: GameInfo[] = [
  {
    id: 'quiz',
    icon: '🎓',
    name: '結業小測驗',
    tag: '這趟記住了多少？',
    terms: ['quiz', '測驗', '考試', '結業', '總複習', '稱號', '問答'],
  },
  {
    id: 'lives',
    icon: '🎭',
    name: '三個埃及人的一生',
    tag: '做選擇，過一輩子',
    terms: ['life', '人生', '一生', '選擇', '日常', '卡伊', '塔塞特', '哈米德', '胡夫', '克麗奧佩脫拉', '納賽爾', '努比亞'],
  },
  { id: 'memory', icon: '🃏', name: '神祇配對翻牌', tag: '把神像和名字配成一對', terms: ['memory', '翻牌', '配對', '記憶'] },
  { id: 'maat', icon: '🪶', name: '心臟秤羽毛', tag: '答錯，心就變重', terms: ['quiz', '問答', '審判', '瑪亞特', '阿米特', 'maat'] },
  { id: 'senet', icon: '🎲', name: '塞尼特棋', tag: '和電腦下一盤法老的棋', terms: ['senet', '棋', '桌遊', 'board game'] },
];

/** Place interactions that play like games: listed under 遊戲 too (they stay under 互動). */
export const gameActivityIds = ['market-bargain', 'mummy-order', 'name-erase', 'tut-dig', 'esna-lock-sim', 'felucca-wind'];
