/**
 * Market haggling as a small dialogue graph, played for one of several common bazaar goods.
 * Every playthrough is different: the opening price is random (the real value is 10%–30% of it),
 * the seller has one of several personalities, the inspection question is drawn from a few per good,
 * and each line and choice comes in several wordings.
 *
 * Prices are in USD. `fair` is a rough guide range for what a tourist should end up paying
 * (from 2026 Khan el-Khalili shopping guides, converted at about 50 EGP = 1 USD).
 */
export interface Choice {
  label: string;
  next: string;
}

export interface Node {
  /** What the seller says or does. */
  say: string;
  /** A short explanation shown under the seller's line (answers the player's question). */
  info?: string;
  /** Current asking price (USD), shown on screen. */
  ask?: number;
  choices?: Choice[];
  /** Ending grade: 3 = great, 2 = fair, 1 = overpaid, 0 = deal fell through. */
  grade?: 0 | 1 | 2 | 3;
  /** Why this ending happened (shown at the end). */
  lesson?: string;
}

export interface Check {
  /** What the player asks. */
  ask: string;
  /** How the seller answers that exact question. */
  say: string;
  /** The real story, in a sentence or two. */
  info: string;
}

export interface Good {
  id: string;
  icon: string;
  name: string;
  /** Measure word for "一 X". */
  unit: string;
  /** Rough fair price range in USD. */
  fair: [number, number];
  /** Seller's opening boasts (one is picked). */
  pitch: string[];
  /** Questions the player can ask to check the goods; one is offered per game. */
  checks: Check[];
  /** Practical tip shown at the end. */
  tip: string;
  /** True when the guides give no figure and the range is our own rough estimate. */
  estimate?: boolean;
  /** Photo asset (Wikimedia Commons), when a fitting free photo was found. */
  assetId?: string;
  /** Group in 紀念品圖鑑. */
  shelf: Shelf;
  /** The hand-written 紀念品圖鑑 card for it; goods without one get a card made from this data. */
  noteId?: string;
}

/** 紀念品圖鑑 groups, in display order. */
export const shelves = [
  "石雕與雕像",
  "服飾與布料",
  "手工藝與家飾",
  "飾品與小物",
  "吃的喝的與香氛",
] as const;
export type Shelf = (typeof shelves)[number];

export const goods: Good[] = [
  {
    id: "papyrus",
    shelf: "手工藝與家飾",
    noteId: "sv-papyrus",
    assetId: "market-papyrus-img",
    icon: "📜",
    name: "莎草紙畫",
    unit: "張",
    fair: [6, 10],
    pitch: ["最好的品質，手工畫的！", "真正的紙莎草，博物館等級！"],
    checks: [
      {
        ask: "這是真的莎草紙嗎？",
        say: "老闆把畫對著光：「你看，纖維一條條縱橫交錯，真的！」",
        info: "真的莎草紙是把莖切成薄片、縱橫兩層壓成的，對光看得到交錯的纖維。便宜的常是香蕉葉做的，看不到格紋。",
      },
      {
        ask: "可以揉一下看看嗎？",
        say: "老闆把一角捲起來再放開：「看，不會裂，也不會皺！」",
        info: "真的莎草紙很有韌性，捲起來不會碎；香蕉葉紙比較脆，一折就裂。",
      },
      {
        ask: "畫是手繪的還是印刷的？",
        say: "老闆指著角落：「看這裡有簽名，還有一點顏料的厚度。」",
        info: "手繪的顏料有厚度、邊緣不完全整齊；印刷的顏色很平，近看是一點一點的網點。",
      },
    ],
    tip: "真的莎草紙對光看得到交錯的纖維，揉一下不會碎。很便宜的常是香蕉葉做的。",
  },
  {
    id: "scarab",
    shelf: "石雕與雕像",
    noteId: "sv-scarab",
    assetId: "market-scarab-img",
    icon: "🪲",
    name: "聖甲蟲石雕",
    unit: "個",
    fair: [2, 4],
    pitch: ["石頭刻的，帶來好運！", "法老的幸運符，手工刻的！"],
    checks: [
      {
        ask: "這是石頭還是塑膠？",
        say: "老闆拿起來敲敲桌面：「聽！是石頭的聲音。」",
        info: "石頭拿在手上涼涼、比較重，敲起來聲音清脆；樹脂做的輕、摸起來是溫的。",
      },
      {
        ask: "底下刻的是什麼？",
        say: "老闆把甲蟲翻過來：「這是法老的名字，保佑你平安。」",
        info: "古代的聖甲蟲印章底部會刻名字或祝福語，當印章或護身符用。紀念品多半是仿刻的。",
      },
      {
        ask: "這是古董嗎？",
        say: "老闆眨眨眼：「很老很老……好啦，是我堂哥上個月刻的。」",
        info: "埃及禁止買賣、帶出古物。號稱古董的幾乎都是仿的，真的反而會在海關惹麻煩。",
      },
    ],
    tip: "小紀念品一次買幾個一起談最划算。石頭的拿在手上涼涼、比較重。",
    estimate: true,
  },
  {
    id: "scarf",
    shelf: "服飾與布料",
    noteId: "sv-cotton",
    assetId: "market-scarf-img",
    icon: "🧣",
    name: "棉質圍巾",
    unit: "條",
    fair: [3, 6],
    pitch: ["百分之百埃及棉！", "最軟的棉，冬天夏天都能用！"],
    checks: [
      {
        ask: "真的是純棉嗎？",
        say: "老闆把圍巾貼到你臉上：「摸摸看，多軟！」",
        info: "純棉摸起來不滑、不太會產生靜電。很多標「埃及棉」的其實是混紡，價格要打折。",
      },
      {
        ask: "洗了會褪色嗎？",
        say: "老闆用濕毛巾擦一擦：「你看，毛巾還是白的！」",
        info: "便宜的染料第一次洗常會掉色。買了先單獨用冷水洗。",
      },
      {
        ask: "這是在埃及做的嗎？",
        say: "老闆翻出標籤：「Made in Egypt，看！」",
        info: "市集裡不少圍巾其實是進口的。看標籤、摸布料，價格也比較好談。",
      },
    ],
    tip: "純棉摸起來不滑、不太會產生靜電。「埃及棉」很多其實是混紡，價格要跟著打折。",
  },
  {
    id: "galabeya",
    shelf: "服飾與布料",
    icon: "👘",
    name: "加拉比亞長袍",
    unit: "件",
    fair: [8, 15],
    pitch: ["手工刺繡，穿上就像埃及人！", "遊輪的埃及之夜一定要穿！"],
    checks: [
      {
        ask: "刺繡是手工的嗎？",
        say: "老闆翻到背面：「你看，線頭都在，機器做不出來！」",
        info: "機器繡的背面很整齊，手工繡的背面線比較亂。手工的價格可以高一些。",
      },
      {
        ask: "可以試穿嗎？",
        say: "老闆直接幫你套上：「太帥了！長度剛好到腳踝。」",
        info: "加拉比亞要長到腳踝才好看。先試穿，袖子和肩膀也要合。",
      },
      {
        ask: "這是男生還是女生穿的？",
        say: "老闆笑著說：「男生的領口簡單，女生的刺繡多，這件都可以。」",
        info: "男款通常素色、領口簡單；女款常有亮片和刺繡。遊輪的「埃及之夜」很多人會穿。",
      },
    ],
    tip: "機器繡的背面很整齊，手工繡的背面線比較亂。先試穿，長度要到腳踝。",
    assetId: "market-galabeya-img",
  },
  {
    id: "spice",
    shelf: "吃的喝的與香氛",
    noteId: "sv-karkade",
    icon: "🌶️",
    name: "香料（100 克）",
    unit: "包",
    fair: [2, 4],
    pitch: [
      "新鮮的孜然、洛神花，還有番紅花！",
      "自己磨的，香到隔壁街都聞得到！",
    ],
    checks: [
      {
        ask: "番紅花是真的嗎？",
        say: "老闆壓低聲音：「最好的，伊朗來的。」",
        info: "真番紅花一克就要好幾美元。很便宜的「番紅花」通常是紅花（safflower），泡水會整杯變黃、沒什麼香味。",
      },
      {
        ask: "這是怎麼算錢的？",
        say: "老闆把香料倒上秤：「100 克，你看，剛剛好。」",
        info: "香料是秤重賣，先問每 100 克多少錢，再看秤上的數字。",
      },
      {
        ask: "洛神花要怎麼喝？",
        say: "老闆遞給你一小杯：「Karkade！冷熱都好喝，加糖。」",
        info: "洛神花茶（karkade）是埃及國民飲料，乾燥花瓣用熱水泡，可熱喝也可冰鎮。",
      },
    ],
    tip: "香料是秤重賣，先問每 100 克多少錢。很便宜的「番紅花」常是紅花，真番紅花一克就要好幾美元。",
    assetId: "market-spice-img",
  },
  {
    id: "perfume",
    shelf: "吃的喝的與香氛",
    noteId: "sv-perfume",
    icon: "🌸",
    name: "蓮花精油",
    unit: "小瓶",
    fair: [3, 6],
    pitch: ["純精油，埃及艷后用的！", "這就是法老的香味！"],
    checks: [
      {
        ask: "有加酒精嗎？",
        say: "老闆在你手背抹一點：「沒有酒精！你看，不會一下就乾掉，聞聞看，一整天都香。」",
        info: "埃及的香精油傳統上是不加酒精的濃縮油，抹開會留一層油感、香味慢慢散開。加了酒精的會很快揮發、留下涼涼的感覺。",
      },
      {
        ask: "蓮花精油是什麼味道？",
        say: "老闆打開瓶蓋：「藍蓮花，甜甜的，像在尼羅河邊。」",
        info: "藍睡蓮是古埃及很重要的花，常出現在壁畫裡，象徵重生。香味偏清甜。",
      },
      {
        ask: "可以帶上飛機嗎？",
        say: "老闆拿出小瓶子：「這瓶只有 10 毫升，放隨身包包沒問題。」",
        info: "隨身行李的液體每瓶不能超過 100 毫升，要放在透明夾鏈袋裡；大瓶的放托運並包好。",
      },
    ],
    tip: "比較兩三家再買。純精油抹開不會很快乾掉；香水店常會順便推銷玻璃瓶，要分開談。",
    assetId: "market-bottle-img",
  },
  {
    id: "bottle",
    shelf: "手工藝與家飾",
    icon: "🏺",
    name: "玻璃香水瓶",
    unit: "個",
    fair: [3, 6],
    pitch: ["手工吹的玻璃，金邊裝飾！", "每一個都是獨一無二的！"],
    checks: [
      {
        ask: "這是手工吹的嗎？",
        say: "老闆把瓶子轉一圈：「看，每一個都有一點不一樣。」",
        info: "手吹玻璃的形狀、厚薄會有小差異，常有細小氣泡；模具做的每個都一模一樣。",
      },
      {
        ask: "會不會很容易破？",
        say: "老闆拿出一疊報紙：「我幫你包三層，保證平安到家。」",
        info: "手吹玻璃很薄，要請老闆包好，放隨身行李比托運安全。",
      },
      {
        ask: "金色的邊是真金嗎？",
        say: "老闆哈哈大笑：「是金色，不是金子！」",
        info: "瓶身的金邊是金色漆或貼金，不是真金，不用為它多付錢。",
      },
    ],
    tip: "手吹玻璃很薄，要請老闆用報紙或泡泡紙包好，放在隨身行李裡帶。",
    estimate: true,
    assetId: "market-bottle-img",
  },
  {
    id: "alabaster",
    shelf: "石雕與雕像",
    noteId: "sv-alabaster",
    icon: "⚱️",
    name: "雪花石膏花瓶",
    unit: "個",
    fair: [10, 20],
    pitch: ["路克索工坊做的，真的雪花石膏！", "跟法老墓裡的一樣的石頭！"],
    checks: [
      {
        ask: "這是真的雪花石膏嗎？",
        say: "老闆把手電筒貼在瓶身：「你看，光會透過來！」",
        info: "真的雪花石膏（方解石）透光、摸起來涼，有天然的紋路。很多是皂石或樹脂做的，透光差、也比較輕。",
      },
      {
        ask: "這是手工做的嗎？",
        say: "老闆指著店後面：「我們的師傅就在後面磨，你去看！」",
        info: "路克索西岸有很多雪花石膏工坊，常會現場表演用手工磨。機器車的內壁比較厚、比較圓滑。",
      },
      {
        ask: "帶回家會不會碎？",
        say: "老闆敲敲瓶身：「石頭很硬！我再幫你包泡泡紙。」",
        info: "雪花石膏其實比較軟、怕摔也怕刮。要包好放隨身行李，不要和硬東西放一起。",
      },
    ],
    tip: "真的雪花石膏透光、摸起來涼。很多是皂石或樹脂做的，透光差、重量也比較輕。",
    estimate: true,
    assetId: "market-alabaster-img",
  },
  {
    id: "cartouche",
    shelf: "飾品與小物",
    noteId: "sv-cartouche",
    assetId: "market-cartouche-img",
    icon: "🔱",
    name: "銀王名圈墜子",
    unit: "個",
    fair: [10, 25],
    pitch: ["把你的名字刻成象形文字，純銀！", "明天就做好，刻你的名字！"],
    checks: [
      {
        ask: "銀是怎麼算錢的？",
        say: "老闆放上秤：「8 克，銀價加手工。」",
        info: "金銀飾是「重量 × 當天金屬價 + 工錢」，能談的只有工錢。請老闆當面秤重。",
      },
      {
        ask: "真的是純銀嗎？",
        say: "老闆把墜子翻過來：「看，這裡有政府的印記。」",
        info: "埃及的金銀飾依法要打上純度印記，銀常見的是 925 或 800。沒有印記的要小心。",
      },
      {
        ask: "名字要怎麼寫成象形文字？",
        say: "老闆拿出一張表：「一個發音一個符號，你的名字……鷹、水、獅子！」",
        info: "王名圈用的是表音的象形文字，一個符號代表一個音。可以先用 App 的王名圈產生器看看自己的名字。",
      },
    ],
    tip: "金銀飾是「重量 × 當天金屬價 + 工錢」，能談的只有工錢。要看銀的印記、要收據。",
  },
  {
    id: "lantern",
    shelf: "手工藝與家飾",
    icon: "🏮",
    name: "黃銅燈籠",
    unit: "盞",
    fair: [5, 15],
    pitch: [
      "手工敲出來的花紋，彩色玻璃！",
      "齋月的燈籠，掛起來整個房間都是星星！",
    ],
    checks: [
      {
        ask: "這是黃銅還是鐵皮？",
        say: "老闆拿磁鐵靠過去：「你看，吸不起來，是黃銅！」",
        info: "黃銅不會被磁鐵吸住、比較重，會慢慢變暗；鐵皮的輕、便宜，容易生鏽。",
      },
      {
        ask: "這種燈籠有什麼故事？",
        say: "老闆點亮燈籠：「這是 fanous，齋月的時候家家戶戶都會掛。」",
        info: "燈籠（fanous）是埃及齋月的象徵，傳說從法蒂瑪王朝時人們提燈迎接哈里發開始。",
      },
      {
        ask: "可以帶上飛機嗎？",
        say: "老闆把燈籠壓扁一點示範：「這款可以拆，平平的放進行李箱。」",
        info: "大燈籠很佔空間，挑能拆開的或小一點的，玻璃的部分要包好。",
      },
    ],
    tip: "大燈籠帶不上飛機，挑能拆開或小一點的。鐵皮的比較輕，價格應該更低。",
    assetId: "market-lantern-img",
  },
  {
    id: "shisha",
    shelf: "手工藝與家飾",
    icon: "💨",
    name: "水煙壺",
    unit: "支",
    fair: [10, 30],
    pitch: ["玻璃瓶身，整支都能用，不只是裝飾！", "開羅咖啡館用的就是這種！"],
    checks: [
      {
        ask: "可以拆開帶上飛機嗎？",
        say: "老闆三兩下拆成三段：「看，放進行李箱剛剛好。」",
        info: "水煙壺可以拆成瓶身、煙管和水管。玻璃瓶要包好放托運；煙草和炭不能帶上飛機。",
      },
      {
        ask: "這是能用的還是裝飾的？",
        say: "老闆吹了一下煙管：「你聽，通的！真的可以用。」",
        info: "裝飾用的接口不密合、比較便宜；能用的要看接口有沒有橡膠墊、管子有沒有通。",
      },
      {
        ask: "水煙是什麼味道的？",
        say: "老闆拿出一盒：「蘋果、薄荷、葡萄，埃及人最愛雙蘋果！」",
        info: "埃及咖啡館的水煙（shisha）常用糖蜜調味的煙草，雙蘋果口味最經典。",
      },
    ],
    tip: "玻璃瓶要包好放托運；煙草和炭不能帶上飛機。裝飾用的比較便宜。",
    assetId: "market-shisha-img",
  },
  {
    id: "inlay-box",
    shelf: "手工藝與家飾",
    assetId: "market-inlay-box-img",
    icon: "🎁",
    name: "珠母貝鑲嵌盒",
    unit: "個",
    fair: [8, 20],
    pitch: [
      "真的貝殼，一片一片手工鑲的！",
      "開羅老師傅做的，傳給孫子都沒問題！",
    ],
    checks: [
      {
        ask: "這是真的貝殼嗎？",
        say: "老闆把盒子斜著對光：「你看，每片顏色都在變，塑膠不會這樣。」",
        info: "真的珠母貝轉動時會有彩虹般的光澤變化，每片紋路不同；塑膠片顏色均勻、光澤死板，敲起來也比較輕。",
      },
      {
        ask: "這是手工鑲的嗎？",
        say: "老闆指著邊緣：「看這些小縫，是一片一片黏上去的。」",
        info: "手工鑲嵌的貝片大小不一、接縫看得出來；整片印刷貼紙的圖案太過整齊。",
      },
      {
        ask: "裡面是什麼木頭？",
        say: "老闆打開盒子聞一聞：「好木頭，很重，不會變形。」",
        info: "好的盒子用實木，拿起來有份量，抽屜和蓋子開關順。便宜的是合板，邊角容易翹。",
      },
    ],
    tip: "開羅的伊斯蘭區有不少鑲嵌工坊。對光轉一轉看光澤，拿起來掂掂重量，再開始談。",
    estimate: true,
  },
  {
    id: "backgammon",
    shelf: "手工藝與家飾",
    assetId: "market-backgammon-img",
    icon: "🎲",
    name: "雙陸棋盤",
    unit: "組",
    fair: [20, 50],
    pitch: ["咖啡館大叔每天在玩的，手工鑲嵌！", "棋盤、棋子、骰子全部都有！"],
    checks: [
      {
        ask: "這是什麼遊戲？",
        say: "老闆擺好棋子：「Tawla！埃及每家咖啡館都在玩，我教你！」",
        info: "雙陸（埃及叫 tawla）是兩人擲骰子走棋的遊戲，埃及咖啡館裡常聽到骰子聲。古埃及也有類似的塞尼特棋。",
      },
      {
        ask: "棋子有齊嗎？",
        say: "老闆一顆一顆數：「15 顆白、15 顆黑，兩顆骰子，全部都在。」",
        info: "一組要有黑白各 15 顆棋子和 2 顆骰子。付錢前當面數清楚。",
      },
      {
        ask: "可以帶上飛機嗎？",
        say: "老闆把棋盤闔起來：「看，像手提箱一樣，有扣子。」",
        info: "棋盤可以對折成盒子，放行李箱沒問題。鑲嵌的表面要用布包著，避免刮傷。",
      },
    ],
    tip: "大件的東西議價空間比較大。先問清楚是不是實木、鑲嵌是真貝殼還是塑膠，再談價。",
    estimate: true,
  },
  {
    id: "statue",
    shelf: "石雕與雕像",
    assetId: "market-statue-img",
    icon: "🗿",
    name: "法老小雕像",
    unit: "尊",
    fair: [5, 15],
    pitch: [
      "黑色玄武岩，跟博物館裡的一模一樣！",
      "圖坦卡門、娜芙蒂蒂，你要哪一個？",
    ],
    checks: [
      {
        ask: "這是石頭還是樹脂？",
        say: "老闆把雕像放到你手上：「重不重？石頭的！」",
        info: "石雕拿起來沉、摸起來涼，底部常看得到石頭的顆粒。樹脂的輕，底部常有灌模留下的平整面或小孔。",
      },
      {
        ask: "這是古董嗎？",
        say: "老闆笑了：「不是不是，古董會讓你坐牢！這是工坊新做的。」",
        info: "埃及禁止買賣和帶出古物。正規的複製品店會開收據，寫明是複製品，出海關比較安心。",
      },
      {
        ask: "這是誰？",
        say: "老闆舉起雕像：「這是娜芙蒂蒂，最美的王后！」",
        info: "最常見的是圖坦卡門、娜芙蒂蒂、阿努比斯和貓神芭絲特，各有不同的故事。",
      },
    ],
    tip: "要「古董」的一律別買。真正的複製品店會開收據，出海關時比較方便。",
    estimate: true,
  },
  {
    id: "magnet",
    shelf: "飾品與小物",
    assetId: "market-magnet-img",
    icon: "🧲",
    name: "冰箱磁鐵（5 個）",
    unit: "組",
    fair: [3, 6],
    pitch: ["金字塔、駱駝、人面獅身，全部都有！", "五個一組，送朋友剛剛好！"],
    checks: [
      {
        ask: "可以自己挑圖案嗎？",
        say: "老闆把整盒倒在桌上：「隨便挑！挑五個。」",
        info: "小紀念品通常可以自己挑款式，一次買越多，平均價格越好談。",
      },
      {
        ask: "這是在埃及做的嗎？",
        say: "老闆眼神飄了一下：「嗯……設計是埃及的。」",
        info: "很多小紀念品其實是進口的。在意的話，可以找標示手工或本地製造的店。",
      },
      {
        ask: "買十個可以更便宜嗎？",
        say: "老闆眼睛一亮：「十個？好啊，我算你朋友價！」",
        info: "小東西最適合整批談價。買多一點，常常能談到幾乎半價。",
      },
    ],
    tip: "小紀念品一次買一大把再談，最划算；送同事朋友很方便。",
    estimate: true,
  },
  {
    id: "dates",
    shelf: "吃的喝的與香氛",
    assetId: "market-dates-img",
    icon: "🌴",
    name: "椰棗（500 克）",
    unit: "盒",
    fair: [2, 5],
    pitch: ["錫瓦綠洲來的，甜得像蜂蜜！", "今年新收的，軟軟的！"],
    checks: [
      {
        ask: "可以試吃嗎？",
        say: "老闆拿一顆給你：「吃吃看！軟不軟？甜不甜？」",
        info: "好吃的椰棗表皮有光澤、果肉軟、不會太乾。試吃是正常的，不用不好意思。",
      },
      {
        ask: "這是哪裡產的？",
        say: "老闆拍拍箱子：「錫瓦！沙漠綠洲，最好的椰棗。」",
        info: "埃及是全世界椰棗產量最多的國家之一，西部沙漠的錫瓦綠洲和巴哈利亞綠洲都很有名。",
      },
      {
        ask: "可以帶回台灣嗎？",
        say: "老闆裝進盒子封好：「包好了，坐飛機沒問題。」",
        info: "乾燥加工的椰棗通常可以帶，但新鮮蔬果不能帶入台灣。買有包裝、標示清楚的比較保險，入境記得照規定申報。",
      },
    ],
    tip: "椰棗秤重賣，先問每公斤多少錢。有包裝、標示清楚的比較方便帶回國。",
    estimate: true,
  },
  {
    id: "slippers",
    shelf: "服飾與布料",
    assetId: "market-slippers-img",
    icon: "🥿",
    name: "皮拖鞋",
    unit: "雙",
    fair: [8, 15],
    pitch: ["真皮的，駱駝皮！", "手工縫的，穿一輩子！"],
    checks: [
      {
        ask: "這是真皮嗎？",
        say: "老闆把鞋湊到你鼻子前：「聞聞看，皮的味道！」",
        info: "真皮有皮革的味道，背面摸起來是毛毛的纖維；人造皮背面是布或網，聞起來有塑膠味。",
      },
      {
        ask: "有我的尺寸嗎？",
        say: "老闆翻出一整排：「42？43？你試試！」",
        info: "先試穿，手工皮拖鞋剛開始會比較緊，穿久了會鬆。",
      },
      {
        ask: "縫線是手工的嗎？",
        say: "老闆指著鞋邊：「看，線有粗有細，是手縫的。」",
        info: "手縫的針腳間距不完全一樣、線比較粗；機器縫的線很細、很整齊。",
      },
    ],
    tip: "先聞、先摸背面確認是不是真皮，再試穿。皮拖鞋在亞斯文和路克索的市集都很常見。",
    estimate: true,
  },
  {
    id: "tshirt",
    shelf: "服飾與布料",
    noteId: "sv-cotton",
    assetId: "market-tshirt-img",
    icon: "👕",
    name: "埃及棉 T 恤",
    unit: "件",
    fair: [5, 10],
    pitch: ["百分之百埃及棉，印你的名字！", "法老圖案，穿回去最有面子！"],
    checks: [
      {
        ask: "真的是埃及棉嗎？",
        say: "老闆把衣服拉一拉：「你看，很厚，很軟，洗不壞！」",
        info: "埃及長纖棉摸起來細滑、有光澤。觀光區的 T 恤多半是一般棉，價格要跟著打折。",
      },
      {
        ask: "圖案洗了會掉嗎？",
        say: "老闆用指甲刮一刮：「不會掉！是好的印刷。」",
        info: "厚厚一層塑膠感的印花，洗幾次容易龜裂。刺繡的比較耐洗。",
      },
      {
        ask: "可以印名字嗎？",
        say: "老闆拿出筆：「可以！象形文字或阿拉伯文，半小時好。」",
        info: "很多店可以現場印名字，價格要一開始就談好，避免做好之後又加價。",
      },
    ],
    tip: "客製化的東西，價錢要在開工前講好、寫下來，避免做好後被加價。",
    estimate: true,
  },
  {
    id: "bastet",
    shelf: "石雕與雕像",
    icon: "🐈‍⬛",
    name: "芭絲特貓神像",
    unit: "尊",
    fair: [3, 8],
    pitch: [
      "貓神芭絲特，保佑你家平安！",
      "黑色的貓，戴金耳環，跟博物館的一樣！",
    ],
    checks: [
      {
        ask: "這隻貓是誰？",
        say: "老闆摸摸貓頭：「芭絲特！古埃及的貓神，保護家裡、保護媽媽和小孩。」",
        info: "芭絲特是貓頭女神，掌管家庭、生育和喜樂。古埃及人很愛貓，還會把貓做成木乃伊。",
      },
      {
        ask: "是石頭還是樹脂？",
        say: "老闆把貓像放在你手心：「重吧？是石頭！」",
        info: "石頭的沉、摸起來涼；樹脂的輕、底部常有灌模的平面或小孔。樹脂的價格要再低一些。",
      },
      {
        ask: "耳環是真金嗎？",
        say: "老闆笑出聲：「金色的，很漂亮，但不是金子啦！」",
        info: "大英博物館那尊著名的貓像戴著金耳環和鼻環，紀念品仿的就是它，耳環是金屬漆。",
      },
    ],
    tip: "大小不同價差很大，先比好尺寸再談。一次買兩三尊（貓神、阿努比斯、法老）一起談最好殺價。",
    estimate: true,
  },
  {
    id: "anubis",
    shelf: "石雕與雕像",
    icon: "🐺",
    name: "阿努比斯趴姿像",
    unit: "尊",
    fair: [4, 10],
    pitch: ["阿努比斯，守護墳墓的神！", "圖坦卡門墓裡那隻，一模一樣！"],
    checks: [
      {
        ask: "牠為什麼趴在箱子上？",
        say: "老闆指著底座：「這是守著寶藏！圖坦卡門的墓裡就有一隻。」",
        info: "圖坦卡門墓裡有一尊黑色的阿努比斯趴在神龕上，守護放內臟罐的寶庫。紀念品多半仿這個造型。",
      },
      {
        ask: "阿努比斯是什麼神？",
        say: "老闆壓低聲音：「死後的路，是他帶你走的。」",
        info: "阿努比斯是胡狼頭的神，負責製作木乃伊，也在冥界秤心儀式裡把心放上天秤。",
      },
      {
        ask: "黑色是石頭本來的顏色嗎？",
        say: "老闆用指甲刮一下底部：「你看，裡面也是黑的。」",
        info: "黑色在古埃及代表尼羅河的沃土和重生。很多紀念品是白石頭或樹脂再漆黑，刮一下底部就看得出來。",
      },
    ],
    tip: "刮一下底部看裡外顏色一不一樣。漆上去的黑色比較便宜。",
    estimate: true,
  },
  {
    id: "nefertiti",
    shelf: "石雕與雕像",
    icon: "👑",
    name: "娜芙蒂蒂頭像",
    unit: "尊",
    fair: [5, 15],
    pitch: ["最美的王后，彩繪的！", "柏林博物館那尊，你在這裡就能帶回家！"],
    checks: [
      {
        ask: "真的那尊在哪裡？",
        say: "老闆嘆口氣：「在德國柏林……應該還給埃及！」",
        info: "娜芙蒂蒂彩繪胸像 1912 年在阿瑪納出土，現在在柏林新博物館。埃及多年來一直要求歸還。",
      },
      {
        ask: "顏色是手繪的嗎？",
        say: "老闆轉過來給你看：「你看眼線，一筆一筆畫的。」",
        info: "手繪的顏色邊緣有一點不整齊，筆觸看得出來；噴漆的顏色很均勻，邊界很直。",
      },
      {
        ask: "為什麼只有一隻眼睛？",
        say: "老闆眨眨眼：「跟真的一樣！真的那尊左眼就是空的。」",
        info: "柏林那尊原作的左眼沒有鑲上石英眼珠，原因到現在還是個謎。有些紀念品會照著做。",
      },
    ],
    tip: "頭像容易摔斷脖子，請老闆包好放隨身行李。彩繪的比單色的貴一些。",
    estimate: true,
  },
  {
    id: "tut-mask",
    shelf: "石雕與雕像",
    icon: "🎭",
    name: "圖坦卡門面具小像",
    unit: "個",
    fair: [4, 12],
    pitch: ["黃金面具，掛在牆上最氣派！", "少年法老，全世界最有名的臉！"],
    checks: [
      {
        ask: "這是金子做的嗎？",
        say: "老闆大笑：「如果是金子，我就不用開店了！」",
        info: "真面具用了約 10 公斤黃金，在大埃及博物館。紀念品是樹脂或石膏上金漆，金漆會慢慢掉色。",
      },
      {
        ask: "下巴那條長長的是什麼？",
        say: "老闆摸摸下巴：「法老的鬍子！神才有這種鬍子。」",
        info: "那是假鬍子，末端捲起的造型代表神。法老戴上它，表示自己和神一樣。",
      },
      {
        ask: "藍色的條紋是什麼？",
        say: "老闆指著頭巾：「這是 nemes，法老的頭巾。」",
        info: "真面具的藍色條紋是青金石和玻璃鑲的。紀念品是漆上去的，近看看得出筆刷痕。",
      },
    ],
    tip: "金漆容易刮花，挑漆面均勻、沒有斑駁的。可以掛牆的款式要確認背後有掛勾。",
    estimate: true,
  },
  {
    id: "pyramid-mini",
    shelf: "石雕與雕像",
    icon: "🔺",
    name: "迷你金字塔",
    unit: "個",
    fair: [2, 5],
    pitch: ["吉薩的石頭做的！", "放在桌上，能量很強！"],
    checks: [
      {
        ask: "真的是金字塔的石頭嗎？",
        say: "老闆停了一下：「呃……是同一種石頭啦。」",
        info: "金字塔的石頭不能撿、不能賣，帶走是違法的。紀念品是一般石頭、玻璃或樹脂做的。",
      },
      {
        ask: "玻璃的和石頭的差多少？",
        say: "老闆把兩個並排：「玻璃的會亮，石頭的比較有感覺。」",
        info: "透明玻璃款常會在裡面雷射雕刻；石頭款比較重。兩種都是幾美元的小東西，別付太多。",
      },
      {
        ask: "可以刻字嗎？",
        say: "老闆拿出刻刀：「名字、日期都可以，五分鐘！」",
        info: "刻字通常另外算錢，要在刻之前講好總價。",
      },
    ],
    tip: "「金字塔的石頭」一律是說說而已。這種小東西一次買幾個一起談最划算。",
    estimate: true,
  },
  {
    id: "keychain",
    shelf: "飾品與小物",
    icon: "🔑",
    name: "鑰匙圈（5 個）",
    unit: "組",
    fair: [2, 4],
    pitch: ["法老、駱駝、生命之符，送朋友最好！", "五個一組，每個都不一樣！"],
    checks: [
      {
        ask: "可以混著挑嗎？",
        say: "老闆把一整串攤開：「隨便挑！你挑好我算你。」",
        info: "鑰匙圈、磁鐵這類小東西通常可以混搭挑，買越多平均越便宜。",
      },
      {
        ask: "環扣牢不牢？",
        say: "老闆用力拉一拉：「你看，不會斷！」",
        info: "便宜的金屬環容易鬆開，自己拉拉看接口，順便看有沒有生鏽。",
      },
      {
        ask: "這個十字是什麼？",
        say: "老闆舉起一個：「Ankh！生命之符，古埃及的生命。」",
        info: "生命之符（ankh）是代表生命的象形文字，神像手上常拿著它，是最常見的埃及紀念品圖案。",
      },
    ],
    tip: "送同事的小東西直接問「十個多少」，數量一大，單價常能砍到一半。",
    estimate: true,
  },
  {
    id: "postcard",
    shelf: "飾品與小物",
    icon: "💌",
    name: "明信片（10 張）",
    unit: "組",
    fair: [1, 3],
    pitch: ["金字塔、神廟、尼羅河，十張一包！", "寄回家，朋友會很羨慕你！"],
    checks: [
      {
        ask: "郵票在哪裡買？",
        say: "老闆指指街角：「郵局在那邊，飯店櫃台也可以幫你寄。」",
        info: "埃及郵局（Egypt Post）可以寄國際明信片，寄到台灣常要好幾週。飯店櫃台多半能代寄。",
      },
      {
        ask: "照片會不會很舊？",
        say: "老闆翻了翻：「都是新的照片！嗯……大部分啦。」",
        info: "有些明信片印的是很多年前的照片，顏色偏黃。挑顏色清楚、印刷不模糊的。",
      },
      {
        ask: "可以自己挑嗎？",
        say: "老闆把架子轉過來：「挑十張，什麼都可以。」",
        info: "明信片通常可以自由挑。在神廟門口賣的常比市集貴，市集裡多走幾攤比較。",
      },
    ],
    tip: "明信片很便宜，殺價別太用力；挑好十張再一起問價。",
    estimate: true,
  },
  {
    id: "bookmark",
    shelf: "手工藝與家飾",
    icon: "🔖",
    name: "莎草紙書籤（5 張）",
    unit: "組",
    fair: [2, 4],
    pitch: ["真的莎草紙，畫上你的名字！", "輕輕的，放進書裡帶回家！"],
    checks: [
      {
        ask: "是真的莎草紙嗎？",
        say: "老闆把書籤對著光：「看，纖維交錯，真的！」",
        info: "和莎草紙畫一樣，對光看得到縱橫交錯的纖維才是真的；香蕉葉做的看不到格紋。",
      },
      {
        ask: "可以寫我的名字嗎？",
        say: "老闆拿起細筆：「象形文字，馬上寫給你！」",
        info: "寫名字通常另外算錢，先問清楚總價。可以先用 App 的王名圈產生器看自己的名字長怎樣。",
      },
      {
        ask: "會不會很容易壞？",
        say: "老闆把書籤彎一彎：「很軟，不會斷！」",
        info: "真的莎草紙很有韌性，但怕水。放在書裡帶回去最不容易折到。",
      },
    ],
    tip: "書籤又輕又薄，最適合大量買來送人；和莎草紙畫一起買可以再談。",
    estimate: true,
  },
  {
    id: "eye-bracelet",
    shelf: "飾品與小物",
    icon: "🧿",
    name: "荷魯斯之眼手鍊",
    unit: "條",
    fair: [2, 5],
    pitch: ["荷魯斯之眼，保護你不生病！", "戴上它，壞運氣都不會靠近！"],
    checks: [
      {
        ask: "這隻眼睛有什麼意思？",
        say: "老闆指著眼睛：「荷魯斯的眼睛，被賽特打傷又治好，所以會保護你！」",
        info: "荷魯斯和賽特爭王位時失去一隻眼睛，後來被治好，所以這個眼睛符號代表痊癒和保護。",
      },
      {
        ask: "是銀的嗎？",
        say: "老闆聳聳肩：「銀色的，很亮！」",
        info: "這種價位的手鍊多半是合金。要真銀的要看 925 印記，價格會高很多。",
      },
      {
        ask: "藍色珠子是什麼？",
        say: "老闆撥了撥珠子：「Faience！古埃及的藍色。」",
        info: "古埃及的藍綠色釉陶（faience）很有名。紀念品的藍珠子多半是玻璃或塑膠。",
      },
    ],
    tip: "這種小飾品大多是合金，拿在手上很輕；買幾條一起談，一條只要一兩美元。",
    estimate: true,
  },
  {
    id: "camel-toy",
    shelf: "飾品與小物",
    icon: "🐫",
    name: "駱駝玩偶",
    unit: "隻",
    fair: [3, 7],
    pitch: ["軟軟的駱駝，小孩最喜歡！", "真的駱駝皮做的！"],
    checks: [
      {
        ask: "真的是駱駝皮嗎？",
        say: "老闆把玩偶湊近：「摸摸看，有毛！」",
        info: "大部分是布或人造毛做的。真皮的有皮革味、背面看得到皮的纖維，價格也高很多。",
      },
      {
        ask: "裡面塞的是什麼？",
        say: "老闆捏一捏駝峰：「棉花，很軟，很安全。」",
        info: "有些便宜玩偶裡塞的是碎布或木屑，捏起來硬硬一塊一塊的。給小孩的要挑縫線密的。",
      },
      {
        ask: "會不會掉毛？",
        say: "老闆用力拍一拍：「你看，不會掉！」",
        info: "用手順著毛摸幾下，手上沾很多毛的就是品質比較差的。",
      },
    ],
    tip: "大小不同價差大。先問最小的價錢，再往上比。",
    estimate: true,
  },
  {
    id: "hip-scarf",
    shelf: "服飾與布料",
    icon: "💃",
    name: "肚皮舞硬幣腰巾",
    unit: "條",
    fair: [4, 8],
    pitch: ["一動就叮叮噹噹，最漂亮！", "跳舞的時候整條街都聽得到！"],
    checks: [
      {
        ask: "硬幣會掉嗎？",
        say: "老闆用力搖一搖：「聽！叮叮噹噹，一個都不會掉！」",
        info: "看看硬幣是一個個縫上的還是只用一條線串著。一個個縫的比較耐用。",
      },
      {
        ask: "綁在哪裡？",
        say: "老闆把腰巾綁在自己腰上扭了兩下：「這裡！屁股上，搖！」",
        info: "腰巾綁在臀部，跳舞時硬幣會隨著擺動發出聲音。在家當圍巾或裝飾布也很好看。",
      },
      {
        ask: "布料是什麼？",
        say: "老闆摸摸布：「雪紡，很輕，很好看。」",
        info: "常見的是雪紡或絨布。絨布的比較重、比較有份量，價格稍高一點。",
      },
    ],
    tip: "一次買兩三種顏色最好談。看硬幣是不是一個個縫牢的。",
    estimate: true,
  },
  {
    id: "turban",
    shelf: "服飾與布料",
    icon: "🧕",
    name: "沙漠頭巾",
    unit: "條",
    fair: [2, 5],
    pitch: ["去沙漠一定要有，我教你綁！", "擋太陽、擋沙子，就像貝都因人！"],
    checks: [
      {
        ask: "可以教我綁嗎？",
        say: "老闆三兩下幫你綁好：「好了！你現在是貝都因人！」",
        info: "老闆多半會很樂意幫你綁，可以趁機拍照學起來。綁好的頭巾可以擋太陽和風沙。",
      },
      {
        ask: "是棉的嗎？",
        say: "老闆把布貼到你臉上：「棉的，透氣！」",
        info: "沙漠裡用棉質的比較透氣吸汗。化纖的摸起來滑、比較悶熱。",
      },
      {
        ask: "這麼長要怎麼用？",
        say: "老闆拉開來：「兩公尺！可以綁頭、圍脖子，晚上冷了還能披。」",
        info: "長方形的大頭巾很多用途：白天擋太陽，沙漠晚上冷可以當圍巾披。",
      },
    ],
    tip: "去白沙漠前買最實用；請老闆教你綁，順便殺價。",
    estimate: true,
  },
  {
    id: "kaftan",
    shelf: "服飾與布料",
    icon: "👗",
    name: "刺繡卡夫坦長袍",
    unit: "件",
    fair: [12, 25],
    pitch: ["女生穿最漂亮，滿滿的刺繡！", "貝都因的手工刺繡！"],
    checks: [
      {
        ask: "刺繡是手工的嗎？",
        say: "老闆翻到背面：「你看，線頭都在！」",
        info: "手工刺繡背面線比較亂、針腳不完全一樣；機器繡的背面很整齊。手工的價格可以高一些。",
      },
      {
        ask: "有大一點的嗎？",
        say: "老闆從底下拉出一疊：「有！所有尺寸都有，你試試！」",
        info: "卡夫坦通常寬鬆，但袖口和領口有大有小，一定要試穿。",
      },
      {
        ask: "和加拉比亞有什麼不一樣？",
        say: "老闆比劃著：「加拉比亞簡單，男生女生都穿；卡夫坦漂亮，刺繡多。」",
        info: "加拉比亞是埃及日常的長袍；卡夫坦一般指更寬鬆、裝飾多的長袍，常在節慶或晚宴穿。",
      },
    ],
    tip: "刺繡越多越貴，先看背面分辨手工或機器，再試穿、再談價。",
    estimate: true,
  },
  {
    id: "nubian-cap",
    shelf: "服飾與布料",
    icon: "🧢",
    name: "努比亞刺繡小帽",
    unit: "頂",
    fair: [2, 5],
    pitch: ["亞斯文努比亞村手工的！", "彩色的線，一針一針縫的！"],
    checks: [
      {
        ask: "這是努比亞人做的嗎？",
        say: "老闆驕傲地說：「我媽媽縫的！我們是努比亞人。」",
        info: "努比亞人住在亞斯文以南的尼羅河一帶，房子漆得五顏六色，手工藝也常用很鮮豔的顏色。",
      },
      {
        ask: "大小合嗎？",
        say: "老闆直接把帽子戴到你頭上：「剛剛好！很帥！」",
        info: "這種小圓帽沒有調整帶，一定要試戴，太緊戴久會頭痛。",
      },
      {
        ask: "男生女生都能戴嗎？",
        say: "老闆笑著說：「都可以！小孩戴也很可愛。」",
        info: "這類小圓帽傳統上是男性戴的，但當紀念品沒有限制。",
      },
    ],
    tip: "在亞斯文的努比亞村買最有味道，價格也常比開羅好談。",
    estimate: true,
  },
  {
    id: "magnet-3d",
    shelf: "飾品與小物",
    icon: "🐪",
    name: "立體樹脂磁鐵",
    unit: "個",
    fair: [1, 3],
    pitch: ["立體的駱駝，會動！", "人面獅身、神廟、帆船，全部都有立體的！"],
    checks: [
      {
        ask: "磁力夠強嗎？",
        say: "老闆把磁鐵啪一聲貼在鐵櫃上：「你看，黏住了！」",
        info: "立體磁鐵比較重，背面的磁片太小的話會滑下來。拿起來試貼看看。",
      },
      {
        ask: "會不會很容易斷？",
        say: "老闆把磁鐵放進小盒子：「我幫你一個一個包。」",
        info: "樹脂的小零件（駱駝腿、帆船桅杆）容易斷，請老闆包好，放在衣服中間帶。",
      },
      {
        ask: "平面的和立體的差多少？",
        say: "老闆把兩種並排：「立體的漂亮，貴一點點啦。」",
        info: "平面的一個常不到一美元；立體的稍貴，但也只是一兩美元的東西。",
      },
    ],
    tip: "跟平面磁鐵混著一起買，一次談一大把最划算。",
    estimate: true,
  },
  {
    id: "stuffed-dates",
    shelf: "吃的喝的與香氛",
    icon: "🍫",
    name: "巧克力夾心椰棗禮盒",
    unit: "盒",
    fair: [4, 10],
    pitch: ["裡面有杏仁，外面是巧克力！", "送禮最好，盒子很漂亮！"],
    checks: [
      {
        ask: "可以試吃一顆嗎？",
        say: "老闆打開一盒：「吃！吃吃看就知道！」",
        info: "試吃是正常的。好的椰棗夾心果肉軟、巧克力不會太甜膩。",
      },
      {
        ask: "天氣熱會融化嗎？",
        say: "老闆把盒子放進冰櫃：「放這裡，回去前再來拿。」",
        info: "巧克力在埃及中午容易軟掉。最後一天再買，或放在背包陰涼處。",
      },
      {
        ask: "保存期限多久？",
        say: "老闆翻到盒子背面：「你看，日期寫在這裡。」",
        info: "有封膜、印著製造和有效日期的盒裝比較好帶回國。入境台灣時照規定申報。",
      },
    ],
    tip: "超市也買得到盒裝夾心椰棗，可以先看標價當參考，再去市集談。",
    estimate: true,
  },
  {
    id: "karkade",
    shelf: "吃的喝的與香氛",
    noteId: "sv-karkade",
    icon: "🌺",
    name: "洛神花乾（250 克）",
    unit: "包",
    fair: [2, 4],
    pitch: ["亞斯文的洛神花，最紅最酸！", "回家泡 karkade，就像還在埃及！"],
    checks: [
      {
        ask: "可以先喝一杯嗎？",
        say: "老闆倒了一杯冰的：「Karkade！喝喝看！」",
        info: "洛神花茶在埃及冷熱都喝，常加很多糖。亞斯文的洛神花特別有名。",
      },
      {
        ask: "怎麼看品質好不好？",
        say: "老闆抓一把給你看：「你看，整朵的，很紅！」",
        info: "好的乾燥花萼顏色深紅、完整不碎；碎屑多或顏色暗的比較舊。",
      },
      {
        ask: "是秤重賣的嗎？",
        say: "老闆把花倒上秤：「250 克，剛好。」",
        info: "先問每公斤多少，再看秤上的數字，不要只聽「一包」多少錢。",
      },
    ],
    tip: "在亞斯文的香料市集買最便宜。先問每公斤價錢，再決定要買多少。",
    estimate: true,
  },
];

export const goodById = new Map(goods.map((g) => [g.id, g]));

/** Round to a friendly dollar amount. */
export const usd = (x: number) =>
  x < 20 ? Math.max(1, Math.round(x)) : Math.round(x / 5) * 5;

export type Rand = () => number;
const between = (rand: Rand, a: number, b: number) => a + (b - a) * rand();
const pickOne = <T>(rand: Rand, xs: T[]): T =>
  xs[Math.floor(rand() * xs.length) % xs.length];

/** The real value is this share of the opening ask. */
export const VALUE_SHARE: [number, number] = [0.1, 0.3];

export interface Prices {
  /** What it is really worth this time (inside the guide range). */
  value: number;
  open: number;
  /** Price after tea / comparing shops / walking away. */
  walk: number;
  high: number;
  offer: number;
  low: number;
  deal: number;
  bundle: number;
  insult: number;
  /** Another shop's price you can quote. */
  other: number;
}

/** Price points for one playthrough. Strictly increasing: insult < offer < deal < low < high ≤ walk < open. */
export function prices(g: Good, rand: Rand = Math.random): Prices {
  const value = usd(between(rand, g.fair[0], g.fair[1]));
  const open0 = usd(value / between(rand, VALUE_SHARE[0], VALUE_SHARE[1]));
  const insult = usd(Math.max(1, value * 0.2));
  const offer = Math.max(usd(value * between(rand, 0.6, 0.85)), insult + 1);
  const deal = Math.max(usd(value * between(rand, 0.9, 1.1)), offer + 1);
  const low = Math.max(usd(value * between(rand, 1.4, 1.9)), deal + 1);
  const high = Math.max(usd(open0 * between(rand, 0.5, 0.6)), low + 1);
  const walk = Math.max(usd(open0 * between(rand, 0.65, 0.8)), high);
  const open = Math.max(open0, walk + 1);
  const bundle = Math.max(usd(value * between(rand, 2.1, 2.5)), low + 1);
  const other = Math.max(usd(value * between(rand, 1.2, 1.5)), deal + 1);
  return { value, open, walk, high, offer, low, deal, bundle, insult, other };
}

/** Seller personalities: each one talks differently and opens a different side path. */
export interface Persona {
  id: "warm" | "tough" | "sad" | "joker" | "pushy" | "elder";
  label: string;
  /** Offers tea (a friendly side path) instead of letting you quote another shop. */
  tea?: boolean;
  hello: string[];
  walk: string[];
  counter: string[];
  firm: string[];
  insult: string[];
}

export const personas: Persona[] = [
  {
    id: "warm",
    label: "熱情的老闆",
    tea: true,
    hello: [
      "「My friend! 歡迎！",
      "「哈囉！你從哪裡來？台灣？好地方！",
      "「進來看看，看看不用錢！",
      "「Ni hao！你好！來來來，坐！",
      "「歡迎歡迎，埃及歡迎你！",
    ],
    walk: [
      "才走兩步，老闆就追出來：「好好好，{walk}！給你特別價！」",
      "老闆在後面喊：「等等！{walk}，最後的價格！」",
      "老闆跑到你前面擋住：「朋友別走！{walk}，好不好？」",
    ],
    counter: [
      "老闆拍拍你的肩：「{offer}？朋友，{low}，我們都開心。」",
      "老闆笑著搖頭：「{offer} 太少了，{low}，好不好？」",
      "老闆假裝心痛：「{offer}？哎呀……看在你笑容的份上，{low}。」",
    ],
    firm: [
      "你走到門口，老闆嘆口氣：「OK，OK，{deal}，就當交個朋友。」",
      "你轉身要走，老闆拉住你：「好啦，{deal}！下次再來！」",
      "老闆大笑著跟你擊掌：「{deal}！你是談判高手，記得幫我介紹客人！」",
    ],
    insult: [
      "老闆還是笑著：「哈哈，你很會開玩笑！」轉身去招呼別的客人。",
      "老闆把東西收回去：「朋友，這個價錢我連材料都買不到。」",
      "老闆的笑容僵住了：「朋友……這樣我會難過的。」",
    ],
  },
  {
    id: "tough",
    label: "強硬的老闆",
    hello: [
      "「看就看，價錢很公道。",
      "老闆坐著沒起身：「",
      "「我們是固定價格，不過……",
      "老闆放下手機，上下打量你：「",
      "「好東西不便宜，便宜沒好東西。",
    ],
    walk: [
      "老闆聳聳肩，等你走到街角才喊：「{walk}，不能再少。」",
      "老闆不追，只說：「{walk}。別家沒有這個品質。」",
      "老闆頭也不抬：「{walk}。要就回來，不要就算了。」",
    ],
    counter: [
      "老闆皺眉：「{offer}？不可能。{low}，最低了。」",
      "老闆拿出計算機按了按：「{offer} 不行，{low}，不能再少了。」",
      "老闆把計算機推回給你，上面寫著 {low}：「這是成本價。」",
    ],
    firm: [
      "你真的走出店門，過了一會兒老闆才喊：「……{deal}，拿去吧。」",
      "你把錢收回口袋，老闆終於點頭：「{deal}，只有今天。」",
      "老闆沉默了很久，最後伸出手：「{deal}。別跟別人說。」",
    ],
    insult: [
      "老闆直接揮手：「不賣。」",
      "老闆把東西收回櫃子，不再看你一眼。",
      "老闆冷冷地說：「去別家問問看吧。」",
    ],
  },
  {
    id: "sad",
    label: "可憐的老闆",
    hello: [
      "「歡迎……今天你是第一個客人，帶給我好運吧！",
      "「拜託看看，最近觀光客好少……",
      "「My friend，我家五個孩子，你看看這個……",
      "「我女兒下個月要結婚，幫幫忙看看……",
    ],
    walk: [
      "老闆追出來，一臉委屈：「好吧……{walk}，我今天還沒開張。」",
      "老闆嘆氣：「{walk}，我不賺錢了，只求開張。」",
      "老闆望著空蕩蕩的店：「{walk}……就當幫幫我。」",
    ],
    counter: [
      "老闆捂著胸口：「{offer}？我的孩子要吃飯！最低 {low}。」",
      "老闆眼眶紅紅：「{offer}……我會破產的。{low}，求求你。」",
      "老闆拿出一張全家福：「你看他們……{low}，好嗎？」",
    ],
    firm: [
      "你走到門口，老闆嘆口氣：「唉……{deal}，就當幫我開張。」",
      "老闆搖搖頭又點點頭：「{deal}……你贏了，我的朋友。」",
      "老闆把東西塞進你手裡：「{deal}，願神保佑你，也保佑我。」",
    ],
    insult: [
      "老闆搖搖頭：「你在開玩笑嗎？」轉身去招呼別的客人。",
      "老闆一臉受傷：「這是手工做的……」不再理你了。",
      "老闆深深嘆口氣，默默把東西放回架上。",
    ],
  },
  {
    id: "joker",
    label: "愛開玩笑的老闆",
    hello: [
      "「Welcome to Alaska！開玩笑的，這裡是埃及！",
      "「你好像埃及人！我給你埃及價……開玩笑的。",
      "「看看不用錢，摸摸不用錢，買才要錢！",
      "「Hello, my friend! 我是這條街最誠實的人……第二誠實。",
    ],
    walk: [
      "老闆在後面喊：「嘿！你掉了東西！……你掉了 {walk} 的好價錢！」",
      "老闆大聲說：「我老婆說太貴了，好啦，{walk}！」",
      "老闆跳出來：「等等！我剛剛算錯了，是 {walk}！」",
    ],
    counter: [
      "老闆假裝昏倒：「{offer}？！救命！……好啦，{low}。」",
      "老闆對隔壁攤喊：「他說 {offer}！」兩個人一起笑，然後說：「{low}。」",
      "老闆把耳朵湊過來：「什麼？我聽不清楚……你說 {low}？好！」",
    ],
    firm: [
      "老闆舉雙手投降：「好好好，{deal}！你比我老婆還會殺價！」",
      "老闆拍桌大笑：「{deal}！你可以來我店裡上班了！」",
      "老闆假裝哭：「{deal}……我今晚只能吃麵包了！」然後笑著幫你包好。",
    ],
    insult: [
      "老闆笑到彎腰：「{insult}？那我送你一張明信片就好！」然後轉身去招呼別人。",
      "老闆搖搖手指：「No no no，這個價錢只能買空氣。」",
    ],
  },
  {
    id: "pushy",
    label: "很會纏的老闆",
    hello: [
      "老闆一路從街口跟著你：「我的店就在這裡，看一下就好！",
      "「Where are you from？台灣！我有朋友在台北！來來來！",
      "老闆已經把東西塞到你手上：「你拿著，拿著就是你的了！",
      "「你剛剛經過我有看到你，你一定要回來看！",
    ],
    walk: [
      "老闆跟著你走了半條街：「{walk}！{walk}！最後一次！」",
      "老闆拉住你的袖子：「別走別走，{walk}，好不好？」",
      "老闆擋在店門口：「你出去會後悔的！{walk}！」",
    ],
    counter: [
      "老闆一邊幫你包裝一邊說：「{offer} 不行，{low}，我已經包好了喔！」",
      "老闆不停說：「{low}、{low}、{low}，好價錢！」",
      "老闆把東西又放回你手上：「{offer}？不行不行，{low}！」",
    ],
    firm: [
      "你真的轉身走，老闆追到街角：「好啦好啦，{deal}！」",
      "老闆終於放手：「{deal}，你贏了，你真的贏了。」",
      "你堅持不讓步，老闆搖搖頭笑了：「{deal}……你是最難纏的客人！」",
    ],
    insult: [
      "連最會纏人的老闆也愣住了：「{insult}……？」他終於放你走了。",
      "老闆把東西一把拿回去：「這個價錢，我自己買！」",
    ],
  },
  {
    id: "elder",
    label: "老師傅",
    tea: true,
    hello: [
      "一位白鬍子老師傅慢慢抬頭：「孩子，坐。",
      "老師傅放下手上的工具：「這間店我開了四十年。",
      "老師傅推推眼鏡：「我爸爸、我爺爺，都在這條街做生意。",
    ],
    walk: [
      "老師傅沒有追，只是慢慢說：「回來吧，{walk}，不要再跑來跑去了。」",
      "老師傅叫住你：「年輕人，{walk}。這是我的良心價。」",
    ],
    counter: [
      "老師傅摸摸鬍子：「{offer}……年輕人，{low}，這是好東西。」",
      "老師傅搖搖頭：「{offer} 不夠工錢。{low}，你可以問問別人。」",
    ],
    firm: [
      "老師傅看著你很久，然後笑了：「你很懂事。{deal}，拿去吧。」",
      "老師傅點點頭：「{deal}。記得好好收著它。」",
    ],
    insult: [
      "老師傅不生氣，只是搖搖頭：「孩子，東西是有價值的。」繼續做他的手工。",
      "老師傅放下東西：「這個價錢，對不起做它的人。」",
    ],
  },
];

const LINES = {
  only: [
    "只要 {open}！」",
    "今天特價 {open}！」",
    "給你 {open}，最好的價錢！」",
    "別人我賣更貴，你 {open}！」",
    "你說多少？……好啦我先說，{open}。」",
    "不是觀光客價，是埃及人價：{open}！」",
  ],
  payFull: [
    "老闆笑得很開心，馬上幫你包好。",
    "老闆立刻收錢，還送你一杯薄荷茶。",
    "老闆大聲跟隔壁攤喊了一句阿拉伯語，兩個人都笑了。",
    "老闆開心到又拿出三樣東西想賣你。",
  ],
  payHigh: [
    "成交！老闆說：「你是我今天最好的朋友。」",
    "老闆馬上握手：「Deal！你很會買！」",
    "老闆迅速包好，笑得合不攏嘴。",
    "老闆收下錢，順手送你一張明信片：「下次再來！」",
  ],
  bundle: [
    "老闆想了想：「兩{unit} {bundle}，再送你一個小東西。」你們握手成交。",
    "老闆對著計算機皺眉，最後點頭：「兩{unit} {bundle}，成交。」",
    "老闆拍手：「兩{unit}！好，{bundle}，你幫我清庫存！」",
  ],
  fair: [
    "成交，一{unit} {low}。價格不算差，你也省下不少時間。",
    "你們握手，一{unit} {low}。老闆看起來很滿意。",
    "一{unit} {low} 成交。老闆一邊包裝一邊哼著歌。",
  ],
  tea: [
    "老闆端來一杯熱紅茶，聊起他爺爺開這家店的故事。最後說：「看在朋友的份上，{walk}。」",
    "你們喝著薄荷茶聊天，老闆說他表哥住在台北。他拍拍你：「朋友價，{walk}！」",
    "小男孩端來兩杯甜甜的紅茶。聊到足球，老闆說他最愛薩拉赫。「喝了我的茶，{walk} 給你。」",
    "你們喝著洛神花茶聊尼羅河。老闆放下杯子：「我們是朋友了，{walk}。」",
  ],
  compare: [
    "老闆瞪大眼睛：「{other}？那是假貨！我的是真的……好啦，{walk}。」",
    "老闆擺擺手：「別家是機器做的。不過……給你 {walk}。」",
    "老闆冷笑：「{other}？那你去買啊！」你轉身，他又叫住你：「好啦，{walk}。」",
    "老闆搖頭：「那是我表弟的店，他亂賣！我給你 {walk}。」",
  ],
};

/** Boasts any seller may use, mixed with the good's own. */
const COMMON_PITCH = [
  "今天最後一個了！",
  "我不賺你錢，交個朋友！",
  "你是今天第一個客人，給你好運價！",
  "全開羅最好的品質！",
];
const CHOICES = {
  buy: ["好，我買了！", "就這個價錢，包起來！", "OK，成交！"],
  walk: [
    "笑著說「La, shukran」，往外走",
    "搖搖頭，說「Ghaly awi（太貴了）」",
    "說「我再逛逛」，轉身離開",
  ],
  tea: ["坐下來喝杯茶聊聊", "接過老闆遞來的茶", "「Shai？好啊，喝一杯」"],
  compare: [
    "「隔壁那家只要 {other}」",
    "「我剛剛在別家看到 {other}」",
    "「街角那家說 {other} 就賣」",
  ],
  offer: [
    "出價 {offer}",
    "「{offer}，怎麼樣？」",
    "伸出手指比 {offer}",
    "在計算機上按 {offer} 給老闆看",
  ],
  insult: ["出價 {insult}", "「{insult}，不能再多」", "笑著說「{insult}？」"],
  high: ["出價 {high}", "「那就 {high} 吧」", "「{high}，可以嗎？」"],
  bundle: [
    "買兩{unit}，算 {bundle}",
    "「兩{unit} {bundle}，好嗎？」",
    "再拿一{unit}，兩{unit}一起 {bundle}",
  ],
  firm: [
    "「{deal}，不然就算了」，準備離開",
    "「{deal} 是我的最後價格」",
    "把 {deal} 現金拿出來放桌上",
  ],
  acceptWalk: ["好，{walk}", "「好吧，{walk} 就 {walk}。」", "點頭：{walk}"],
  acceptLow: ["好，{low}", "「好吧，{low}。」", "點頭：{low}"],
};

/** Replace `{name}` with values; prices get a $ sign, `unit` is plain text. */
function fill(t: string, vars: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = vars[k];
    if (v === undefined) return m;
    return typeof v === "number" ? `$${v}` : v;
  });
}

export const START = "start";

export interface Scene {
  nodes: Record<string, Node>;
  prices: Prices;
  persona: Persona;
  check: Check;
}

/** One playthrough for a good. Pass a seeded `rand` to replay the same game. */
export function scene(g: Good, rand: Rand = Math.random): Scene {
  const p = prices(g, rand);
  const persona = pickOne(rand, personas);
  const check = pickOne(rand, g.checks);
  const vars: Record<string, string | number> = { ...p, unit: g.unit };
  const line = (xs: string[]) => fill(pickOne(rand, xs), vars);
  const shuffled = (xs: Choice[]) =>
    xs
      .map((c) => ({ c, k: rand() }))
      .sort((a, b) => a.k - b.k)
      .map((x) => x.c);
  // A side path: the warm seller offers tea; otherwise you may quote another shop's price.
  const side: Choice | null = persona.tea
    ? { label: line(CHOICES.tea), next: "tea" }
    : rand() < 0.6
      ? { label: line(CHOICES.compare), next: "compare" }
      : null;
  const lowered = (say: string): Node => ({
    say,
    ask: p.walk,
    choices: shuffled([
      { label: line(CHOICES.offer), next: "counter" },
      { label: line(CHOICES.insult), next: "insult" },
      { label: line(CHOICES.acceptWalk), next: "payHigh" },
    ]),
  });
  return {
    prices: p,
    persona,
    check,
    nodes: {
      start: {
        say: `${line(persona.hello)}這${g.unit}${g.name}，${pickOne(rand, rand() < 0.75 ? g.pitch : COMMON_PITCH)}${line(LINES.only)}`,
        ask: p.open,
        choices: shuffled([
          { label: line(CHOICES.buy), next: "payFull" },
          { label: check.ask, next: "check" },
          { label: line(CHOICES.walk), next: "walk" },
          ...(side ? [side] : []),
        ]),
      },
      payFull: {
        say: line(LINES.payFull),
        grade: 1,
        lesson:
          "觀光區的第一個開價常是真實價值的三到十倍。先問價、比幾家，再決定。",
      },
      check: {
        say: check.say,
        info: check.info,
        ask: p.open,
        choices: shuffled([
          { label: line(CHOICES.offer), next: "counter" },
          { label: line(CHOICES.insult), next: "insult" },
          { label: line(CHOICES.high), next: "payHigh" },
        ]),
      },
      walk: lowered(line(persona.walk)),
      tea: lowered(line(LINES.tea)),
      compare: lowered(line(LINES.compare)),
      insult: {
        say: line(persona.insult),
        grade: 0,
        lesson:
          "出價太低會讓對方覺得不被尊重。先想清楚東西大概值多少，從比它低一點的價錢開始談。",
      },
      payHigh: {
        say: line(LINES.payHigh),
        grade: 1,
        lesson:
          "只殺一點點就成交，通常還是付多了。開價可能是真實價值的好幾倍，可以再多來回幾次。",
      },
      counter: {
        say: line(persona.counter),
        ask: p.low,
        choices: shuffled([
          { label: line(CHOICES.bundle), next: "bundle" },
          { label: line(CHOICES.firm), next: "firm" },
          { label: line(CHOICES.acceptLow), next: "fair" },
        ]),
      },
      bundle: {
        say: line(LINES.bundle),
        grade: 3,
        lesson: "買多件一起談、讓對方也有面子，常常能拿到好價錢。",
      },
      firm: {
        say: line(persona.firm),
        grade: 3,
        lesson: "說出底價、態度友善但真的願意走開，是最有效的議價方式。",
      },
      fair: {
        say: line(LINES.fair),
        grade: 2,
        lesson: `從 $${p.open} 談到 $${p.low} 已經不錯。如果還有時間，可以再往下談一點。`,
      },
    },
  };
}

/** Every path from START must end at a graded ending. */
export function endings(
  nodes: Record<string, Node>,
  from = START,
  seen = new Set<string>(),
): string[] {
  const n = nodes[from];
  if (!n) throw new Error(`missing node ${from}`);
  if (!n.choices?.length) return [from];
  if (seen.has(from)) throw new Error(`loop at ${from}`);
  seen.add(from);
  return n.choices.flatMap((c) => endings(nodes, c.next, new Set(seen)));
}
