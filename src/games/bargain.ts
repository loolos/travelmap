/**
 * Market haggling as a small dialogue graph, played for one of several common bazaar goods.
 * Prices are in USD. `fair` is a rough guide range for what a tourist should end up paying
 * (from 2026 Khan el-Khalili shopping guides, converted at about 50 EGP = 1 USD); the first
 * asking price is set at about 3× the middle of that range, as the guides describe.
 */
export interface Choice {
  label: string;
  next: string;
}

export interface Node {
  /** What the seller says or does. */
  say: string;
  /** Current asking price (USD), shown on screen. */
  ask?: number;
  choices?: Choice[];
  /** Ending grade: 3 = great, 2 = fair, 1 = overpaid, 0 = deal fell through. */
  grade?: 0 | 1 | 2 | 3;
  /** Why this ending happened (shown at the end). */
  lesson?: string;
}

export interface Good {
  id: string;
  icon: string;
  name: string;
  /** Measure word for "一 X". */
  unit: string;
  /** Rough fair price range in USD. */
  fair: [number, number];
  /** Seller's opening boast. */
  pitch: string;
  /** What you ask to check it's genuine, and how the seller answers. */
  check: { ask: string; say: string };
  /** Practical tip shown at the end. */
  tip: string;
  /** True when the guides give no figure and the range is our own rough estimate. */
  estimate?: boolean;
}

export const goods: Good[] = [
  {
    id: 'papyrus',
    icon: '📜',
    name: '莎草紙畫',
    unit: '張',
    fair: [6, 10],
    pitch: '最好的品質，手工畫的！',
    check: { ask: '這是真的莎草紙嗎？', say: '老闆把畫對著光：「你看，纖維一條條縱橫交錯，真的！」' },
    tip: '真的莎草紙對光看得到交錯的纖維，揉一下不會碎。很便宜的常是香蕉葉做的。',
  },
  {
    id: 'scarab',
    icon: '🪲',
    name: '聖甲蟲石雕',
    unit: '個',
    fair: [2, 4],
    pitch: '石頭刻的，帶來好運！',
    check: { ask: '這是石頭還是塑膠？', say: '老闆拿起來敲敲桌面：「聽！是石頭的聲音。」' },
    tip: '小紀念品一次買幾個一起談最划算。石頭的拿在手上涼涼、比較重。',
    estimate: true,
  },
  {
    id: 'scarf',
    icon: '🧣',
    name: '棉質圍巾',
    unit: '條',
    fair: [3, 6],
    pitch: '百分之百埃及棉！',
    check: { ask: '真的是純棉嗎？', say: '老闆把圍巾貼到你臉上：「摸摸看，多軟！」' },
    tip: '純棉摸起來不滑、不太會產生靜電。「埃及棉」很多其實是混紡，價格要跟著打折。',
  },
  {
    id: 'galabeya',
    icon: '👘',
    name: '加拉比亞長袍',
    unit: '件',
    fair: [8, 15],
    pitch: '手工刺繡，穿上就像埃及人！',
    check: { ask: '刺繡是手工的嗎？', say: '老闆翻到背面：「你看，線頭都在，機器做不出來！」' },
    tip: '機器繡的背面很整齊，手工繡的背面線比較亂。先試穿，長度要到腳踝。',
  },
  {
    id: 'spice',
    icon: '🌶️',
    name: '香料（100 克）',
    unit: '包',
    fair: [1, 4],
    pitch: '新鮮的孜然、洛神花，還有番紅花！',
    check: { ask: '番紅花是真的嗎？', say: '老闆壓低聲音：「最好的，伊朗來的。」' },
    tip: '香料是秤重賣，先問每 100 克多少錢。很便宜的「番紅花」常是紅花，真番紅花一克就要好幾美元。',
  },
  {
    id: 'perfume',
    icon: '🌸',
    name: '蓮花精油',
    unit: '小瓶',
    fair: [3, 6],
    pitch: '純精油，沒有酒精，埃及艷后用的！',
    check: { ask: '有加酒精嗎？', say: '老闆在你手背抹一點：「聞聞看，一整天都香。」' },
    tip: '比較兩三家再買。純精油抹開不會很快乾掉；香水店常會順便推銷玻璃瓶，要分開談。',
  },
  {
    id: 'bottle',
    icon: '🏺',
    name: '玻璃香水瓶',
    unit: '個',
    fair: [3, 6],
    pitch: '手工吹的玻璃，金邊裝飾！',
    check: { ask: '這是手工吹的嗎？', say: '老闆把瓶子轉一圈：「看，每一個都有一點不一樣。」' },
    tip: '手吹玻璃很薄，要請老闆用報紙或泡泡紙包好，放在隨身行李裡帶。',
    estimate: true,
  },
  {
    id: 'alabaster',
    icon: '⚱️',
    name: '雪花石膏花瓶',
    unit: '個',
    fair: [10, 20],
    pitch: '路克索工坊做的，真的雪花石膏！',
    check: { ask: '這是真的雪花石膏嗎？', say: '老闆把手電筒貼在瓶身：「你看，光會透過來！」' },
    tip: '真的雪花石膏透光、摸起來涼。很多是皂石或樹脂做的，透光差、重量也比較輕。',
    estimate: true,
  },
  {
    id: 'cartouche',
    icon: '🔱',
    name: '銀王名圈墜子',
    unit: '個',
    fair: [10, 25],
    pitch: '把你的名字刻成象形文字，純銀！',
    check: { ask: '銀是怎麼算錢的？', say: '老闆放上秤：「8 克，銀價加手工。」' },
    tip: '金銀飾是「重量 × 當天金屬價 + 工錢」，能談的只有工錢。要看銀的印記、要收據。',
  },
  {
    id: 'lantern',
    icon: '🏮',
    name: '黃銅燈籠',
    unit: '盞',
    fair: [5, 15],
    pitch: '手工敲出來的花紋，彩色玻璃！',
    check: { ask: '這是黃銅還是鐵皮？', say: '老闆拿磁鐵靠過去：「你看，吸不起來，是黃銅！」' },
    tip: '大燈籠帶不上飛機，挑能拆開或小一點的。鐵皮的比較輕，價格應該更低。',
  },
  {
    id: 'shisha',
    icon: '💨',
    name: '水煙壺',
    unit: '支',
    fair: [10, 30],
    pitch: '玻璃瓶身，整支都能用，不只是裝飾！',
    check: { ask: '可以拆開帶上飛機嗎？', say: '老闆三兩下拆成三段：「看，放進行李箱剛剛好。」' },
    tip: '玻璃瓶要包好放托運；煙草和炭不能帶上飛機。裝飾用的比較便宜。',
  },
];

export const goodById = new Map(goods.map((g) => [g.id, g]));

/** Round to a friendly dollar amount. */
export const usd = (x: number) => (x < 20 ? Math.max(1, Math.round(x)) : Math.round(x / 5) * 5);

/** Price points of the haggle for one good, all from the middle of its fair range. */
export function prices(g: Good) {
  const f = (g.fair[0] + g.fair[1]) / 2;
  return {
    open: usd(f * 3),
    walk: usd(f * 2.3),
    high: usd(f * 2.2),
    offer: usd(f * 0.8),
    low: usd(f * 1.6),
    deal: usd(f),
    bundle: usd(f * 2.3),
    insult: usd(Math.max(1, f * 0.25)),
  };
}

export const START = 'start';

/** The dialogue for one good. */
export function scene(g: Good): Record<string, Node> {
  const p = prices(g);
  const one = `一${g.unit}`;
  return {
    start: {
      say: `「My friend! 歡迎！這${g.unit}${g.name}，${g.pitch}只要 $${p.open}！」`,
      ask: p.open,
      choices: [
        { label: '好，我買了！', next: 'payFull' },
        { label: g.check.ask, next: 'check' },
        { label: '笑著說「La, shukran」，往外走', next: 'walk' },
      ],
    },
    payFull: {
      say: '老闆笑得很開心，馬上幫你包好。',
      grade: 1,
      lesson: '觀光區的第一個開價常是行情的三到五倍。先問價、比幾家，再決定。',
    },
    check: {
      say: g.check.say,
      ask: p.open,
      choices: [
        { label: `出價 $${p.offer}`, next: 'counter' },
        { label: `出價 $${p.insult}`, next: 'insult' },
        { label: `出價 $${p.high}`, next: 'payHigh' },
      ],
    },
    walk: {
      say: `才走兩步，老闆就追出來：「好好好，$${p.walk}！給你特別價！」`,
      ask: p.walk,
      choices: [
        { label: `出價 $${p.offer}`, next: 'counter' },
        { label: `出價 $${p.insult}`, next: 'insult' },
        { label: `好吧，$${p.walk}`, next: 'payHigh' },
      ],
    },
    insult: {
      say: '老闆搖搖頭：「你在開玩笑嗎？」轉身去招呼別的客人。',
      grade: 0,
      lesson: '出價太低會讓對方覺得不被尊重。從開價的三成左右開始談，比較容易談下去。',
    },
    payHigh: {
      say: '成交！老闆說：「你是我今天最好的朋友。」',
      grade: 1,
      lesson: '只殺一點點就成交，通常還是付多了。可以再多來回一兩次。',
    },
    counter: {
      say: `老闆捂著胸口：「$${p.offer}？我的孩子要吃飯！最低 $${p.low}。」`,
      ask: p.low,
      choices: [
        { label: `買兩${g.unit}，算 $${p.bundle}`, next: 'bundle' },
        { label: `「$${p.deal}，不然就算了」，準備離開`, next: 'firm' },
        { label: `好，$${p.low}`, next: 'fair' },
      ],
    },
    bundle: {
      say: `老闆想了想：「兩${g.unit} $${p.bundle}，再送你一個小東西。」你們握手成交。`,
      grade: 3,
      lesson: '買多件一起談、讓對方也有面子，常常能拿到好價錢。',
    },
    firm: {
      say: `你走到門口，老闆嘆口氣：「OK，OK，$${p.deal}，就當交個朋友。」`,
      grade: 3,
      lesson: '說出底價、態度友善但真的願意走開，是最有效的議價方式。',
    },
    fair: {
      say: `成交，${one} $${p.low}。價格不算差，你也省下不少時間。`,
      grade: 2,
      lesson: `從 $${p.open} 談到 $${p.low} 已經不錯。如果還有時間，可以再往下談一點。`,
    },
  };
}

/** Every path from START must end at a graded ending. */
export function endings(nodes: Record<string, Node>, from = START, seen = new Set<string>()): string[] {
  const n = nodes[from];
  if (!n) throw new Error(`missing node ${from}`);
  if (!n.choices?.length) return [from];
  if (seen.has(from)) throw new Error(`loop at ${from}`);
  seen.add(from);
  return n.choices.flatMap((c) => endings(nodes, c.next, new Set(seen)));
}
