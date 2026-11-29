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
}

export const goods: Good[] = [
  {
    id: 'papyrus',
    assetId: 'market-papyrus-img',
    icon: '📜',
    name: '莎草紙畫',
    unit: '張',
    fair: [6, 10],
    pitch: ['最好的品質，手工畫的！', '真正的紙莎草，博物館等級！'],
    checks: [
      {
        ask: '這是真的莎草紙嗎？',
        say: '老闆把畫對著光：「你看，纖維一條條縱橫交錯，真的！」',
        info: '真的莎草紙是把莖切成薄片、縱橫兩層壓成的，對光看得到交錯的纖維。便宜的常是香蕉葉做的，看不到格紋。',
      },
      {
        ask: '可以揉一下看看嗎？',
        say: '老闆把一角捲起來再放開：「看，不會裂，也不會皺！」',
        info: '真的莎草紙很有韌性，捲起來不會碎；香蕉葉紙比較脆，一折就裂。',
      },
      {
        ask: '畫是手繪的還是印刷的？',
        say: '老闆指著角落：「看這裡有簽名，還有一點顏料的厚度。」',
        info: '手繪的顏料有厚度、邊緣不完全整齊；印刷的顏色很平，近看是一點一點的網點。',
      },
    ],
    tip: '真的莎草紙對光看得到交錯的纖維，揉一下不會碎。很便宜的常是香蕉葉做的。',
  },
  {
    id: 'scarab',
    assetId: 'market-scarab-img',
    icon: '🪲',
    name: '聖甲蟲石雕',
    unit: '個',
    fair: [2, 4],
    pitch: ['石頭刻的，帶來好運！', '法老的幸運符，手工刻的！'],
    checks: [
      {
        ask: '這是石頭還是塑膠？',
        say: '老闆拿起來敲敲桌面：「聽！是石頭的聲音。」',
        info: '石頭拿在手上涼涼、比較重，敲起來聲音清脆；樹脂做的輕、摸起來是溫的。',
      },
      {
        ask: '底下刻的是什麼？',
        say: '老闆把甲蟲翻過來：「這是法老的名字，保佑你平安。」',
        info: '古代的聖甲蟲印章底部會刻名字或祝福語，當印章或護身符用。紀念品多半是仿刻的。',
      },
      {
        ask: '這是古董嗎？',
        say: '老闆眨眨眼：「很老很老……好啦，是我堂哥上個月刻的。」',
        info: '埃及禁止買賣、帶出古物。號稱古董的幾乎都是仿的，真的反而會在海關惹麻煩。',
      },
    ],
    tip: '小紀念品一次買幾個一起談最划算。石頭的拿在手上涼涼、比較重。',
    estimate: true,
  },
  {
    id: 'scarf',
    assetId: 'market-scarf-img',
    icon: '🧣',
    name: '棉質圍巾',
    unit: '條',
    fair: [3, 6],
    pitch: ['百分之百埃及棉！', '最軟的棉，冬天夏天都能用！'],
    checks: [
      {
        ask: '真的是純棉嗎？',
        say: '老闆把圍巾貼到你臉上：「摸摸看，多軟！」',
        info: '純棉摸起來不滑、不太會產生靜電。很多標「埃及棉」的其實是混紡，價格要打折。',
      },
      {
        ask: '洗了會褪色嗎？',
        say: '老闆用濕毛巾擦一擦：「你看，毛巾還是白的！」',
        info: '便宜的染料第一次洗常會掉色。買了先單獨用冷水洗。',
      },
      {
        ask: '這是在埃及做的嗎？',
        say: '老闆翻出標籤：「Made in Egypt，看！」',
        info: '市集裡不少圍巾其實是進口的。看標籤、摸布料，價格也比較好談。',
      },
    ],
    tip: '純棉摸起來不滑、不太會產生靜電。「埃及棉」很多其實是混紡，價格要跟著打折。',
  },
  {
    id: 'galabeya',
    icon: '👘',
    name: '加拉比亞長袍',
    unit: '件',
    fair: [8, 15],
    pitch: ['手工刺繡，穿上就像埃及人！', '遊輪的埃及之夜一定要穿！'],
    checks: [
      {
        ask: '刺繡是手工的嗎？',
        say: '老闆翻到背面：「你看，線頭都在，機器做不出來！」',
        info: '機器繡的背面很整齊，手工繡的背面線比較亂。手工的價格可以高一些。',
      },
      {
        ask: '可以試穿嗎？',
        say: '老闆直接幫你套上：「太帥了！長度剛好到腳踝。」',
        info: '加拉比亞要長到腳踝才好看。先試穿，袖子和肩膀也要合。',
      },
      {
        ask: '這是男生還是女生穿的？',
        say: '老闆笑著說：「男生的領口簡單，女生的刺繡多，這件都可以。」',
        info: '男款通常素色、領口簡單；女款常有亮片和刺繡。遊輪的「埃及之夜」很多人會穿。',
      },
    ],
    tip: '機器繡的背面很整齊，手工繡的背面線比較亂。先試穿，長度要到腳踝。',
    assetId: 'market-galabeya-img',
  },
  {
    id: 'spice',
    icon: '🌶️',
    name: '香料（100 克）',
    unit: '包',
    fair: [2, 4],
    pitch: ['新鮮的孜然、洛神花，還有番紅花！', '自己磨的，香到隔壁街都聞得到！'],
    checks: [
      {
        ask: '番紅花是真的嗎？',
        say: '老闆壓低聲音：「最好的，伊朗來的。」',
        info: '真番紅花一克就要好幾美元。很便宜的「番紅花」通常是紅花（safflower），泡水會整杯變黃、沒什麼香味。',
      },
      {
        ask: '這是怎麼算錢的？',
        say: '老闆把香料倒上秤：「100 克，你看，剛剛好。」',
        info: '香料是秤重賣，先問每 100 克多少錢，再看秤上的數字。',
      },
      {
        ask: '洛神花要怎麼喝？',
        say: '老闆遞給你一小杯：「Karkade！冷熱都好喝，加糖。」',
        info: '洛神花茶（karkade）是埃及國民飲料，乾燥花瓣用熱水泡，可熱喝也可冰鎮。',
      },
    ],
    tip: '香料是秤重賣，先問每 100 克多少錢。很便宜的「番紅花」常是紅花，真番紅花一克就要好幾美元。',
    assetId: 'market-spice-img',
  },
  {
    id: 'perfume',
    icon: '🌸',
    name: '蓮花精油',
    unit: '小瓶',
    fair: [3, 6],
    pitch: ['純精油，埃及艷后用的！', '這就是法老的香味！'],
    checks: [
      {
        ask: '有加酒精嗎？',
        say: '老闆在你手背抹一點：「沒有酒精！你看，不會一下就乾掉，聞聞看，一整天都香。」',
        info: '埃及的香精油傳統上是不加酒精的濃縮油，抹開會留一層油感、香味慢慢散開。加了酒精的會很快揮發、留下涼涼的感覺。',
      },
      {
        ask: '蓮花精油是什麼味道？',
        say: '老闆打開瓶蓋：「藍蓮花，甜甜的，像在尼羅河邊。」',
        info: '藍睡蓮是古埃及很重要的花，常出現在壁畫裡，象徵重生。香味偏清甜。',
      },
      {
        ask: '可以帶上飛機嗎？',
        say: '老闆拿出小瓶子：「這瓶只有 10 毫升，放隨身包包沒問題。」',
        info: '隨身行李的液體每瓶不能超過 100 毫升，要放在透明夾鏈袋裡；大瓶的放托運並包好。',
      },
    ],
    tip: '比較兩三家再買。純精油抹開不會很快乾掉；香水店常會順便推銷玻璃瓶，要分開談。',
    assetId: 'market-bottle-img',
  },
  {
    id: 'bottle',
    icon: '🏺',
    name: '玻璃香水瓶',
    unit: '個',
    fair: [3, 6],
    pitch: ['手工吹的玻璃，金邊裝飾！', '每一個都是獨一無二的！'],
    checks: [
      {
        ask: '這是手工吹的嗎？',
        say: '老闆把瓶子轉一圈：「看，每一個都有一點不一樣。」',
        info: '手吹玻璃的形狀、厚薄會有小差異，常有細小氣泡；模具做的每個都一模一樣。',
      },
      {
        ask: '會不會很容易破？',
        say: '老闆拿出一疊報紙：「我幫你包三層，保證平安到家。」',
        info: '手吹玻璃很薄，要請老闆包好，放隨身行李比托運安全。',
      },
      {
        ask: '金色的邊是真金嗎？',
        say: '老闆哈哈大笑：「是金色，不是金子！」',
        info: '瓶身的金邊是金色漆或貼金，不是真金，不用為它多付錢。',
      },
    ],
    tip: '手吹玻璃很薄，要請老闆用報紙或泡泡紙包好，放在隨身行李裡帶。',
    estimate: true,
    assetId: 'market-bottle-img',
  },
  {
    id: 'alabaster',
    icon: '⚱️',
    name: '雪花石膏花瓶',
    unit: '個',
    fair: [10, 20],
    pitch: ['路克索工坊做的，真的雪花石膏！', '跟法老墓裡的一樣的石頭！'],
    checks: [
      {
        ask: '這是真的雪花石膏嗎？',
        say: '老闆把手電筒貼在瓶身：「你看，光會透過來！」',
        info: '真的雪花石膏（方解石）透光、摸起來涼，有天然的紋路。很多是皂石或樹脂做的，透光差、也比較輕。',
      },
      {
        ask: '這是手工做的嗎？',
        say: '老闆指著店後面：「我們的師傅就在後面磨，你去看！」',
        info: '路克索西岸有很多雪花石膏工坊，常會現場表演用手工磨。機器車的內壁比較厚、比較圓滑。',
      },
      {
        ask: '帶回家會不會碎？',
        say: '老闆敲敲瓶身：「石頭很硬！我再幫你包泡泡紙。」',
        info: '雪花石膏其實比較軟、怕摔也怕刮。要包好放隨身行李，不要和硬東西放一起。',
      },
    ],
    tip: '真的雪花石膏透光、摸起來涼。很多是皂石或樹脂做的，透光差、重量也比較輕。',
    estimate: true,
    assetId: 'market-alabaster-img',
  },
  {
    id: 'cartouche',
    assetId: 'market-cartouche-img',
    icon: '🔱',
    name: '銀王名圈墜子',
    unit: '個',
    fair: [10, 25],
    pitch: ['把你的名字刻成象形文字，純銀！', '明天就做好，刻你的名字！'],
    checks: [
      {
        ask: '銀是怎麼算錢的？',
        say: '老闆放上秤：「8 克，銀價加手工。」',
        info: '金銀飾是「重量 × 當天金屬價 + 工錢」，能談的只有工錢。請老闆當面秤重。',
      },
      {
        ask: '真的是純銀嗎？',
        say: '老闆把墜子翻過來：「看，這裡有政府的印記。」',
        info: '埃及的金銀飾依法要打上純度印記，銀常見的是 925 或 800。沒有印記的要小心。',
      },
      {
        ask: '名字要怎麼寫成象形文字？',
        say: '老闆拿出一張表：「一個發音一個符號，你的名字……鷹、水、獅子！」',
        info: '王名圈用的是表音的象形文字，一個符號代表一個音。可以先用 App 的王名圈產生器看看自己的名字。',
      },
    ],
    tip: '金銀飾是「重量 × 當天金屬價 + 工錢」，能談的只有工錢。要看銀的印記、要收據。',
  },
  {
    id: 'lantern',
    icon: '🏮',
    name: '黃銅燈籠',
    unit: '盞',
    fair: [5, 15],
    pitch: ['手工敲出來的花紋，彩色玻璃！', '齋月的燈籠，掛起來整個房間都是星星！'],
    checks: [
      {
        ask: '這是黃銅還是鐵皮？',
        say: '老闆拿磁鐵靠過去：「你看，吸不起來，是黃銅！」',
        info: '黃銅不會被磁鐵吸住、比較重，會慢慢變暗；鐵皮的輕、便宜，容易生鏽。',
      },
      {
        ask: '這種燈籠有什麼故事？',
        say: '老闆點亮燈籠：「這是 fanous，齋月的時候家家戶戶都會掛。」',
        info: '燈籠（fanous）是埃及齋月的象徵，傳說從法蒂瑪王朝時人們提燈迎接哈里發開始。',
      },
      {
        ask: '可以帶上飛機嗎？',
        say: '老闆把燈籠壓扁一點示範：「這款可以拆，平平的放進行李箱。」',
        info: '大燈籠很佔空間，挑能拆開的或小一點的，玻璃的部分要包好。',
      },
    ],
    tip: '大燈籠帶不上飛機，挑能拆開或小一點的。鐵皮的比較輕，價格應該更低。',
    assetId: 'market-lantern-img',
  },
  {
    id: 'shisha',
    icon: '💨',
    name: '水煙壺',
    unit: '支',
    fair: [10, 30],
    pitch: ['玻璃瓶身，整支都能用，不只是裝飾！', '開羅咖啡館用的就是這種！'],
    checks: [
      {
        ask: '可以拆開帶上飛機嗎？',
        say: '老闆三兩下拆成三段：「看，放進行李箱剛剛好。」',
        info: '水煙壺可以拆成瓶身、煙管和水管。玻璃瓶要包好放托運；煙草和炭不能帶上飛機。',
      },
      {
        ask: '這是能用的還是裝飾的？',
        say: '老闆吹了一下煙管：「你聽，通的！真的可以用。」',
        info: '裝飾用的接口不密合、比較便宜；能用的要看接口有沒有橡膠墊、管子有沒有通。',
      },
      {
        ask: '水煙是什麼味道的？',
        say: '老闆拿出一盒：「蘋果、薄荷、葡萄，埃及人最愛雙蘋果！」',
        info: '埃及咖啡館的水煙（shisha）常用糖蜜調味的煙草，雙蘋果口味最經典。',
      },
    ],
    tip: '玻璃瓶要包好放托運；煙草和炭不能帶上飛機。裝飾用的比較便宜。',
    assetId: 'market-shisha-img',
  },
  {
    id: 'inlay-box',
    assetId: 'market-inlay-box-img',
    icon: '🎁',
    name: '珠母貝鑲嵌盒',
    unit: '個',
    fair: [8, 20],
    pitch: ['真的貝殼，一片一片手工鑲的！', '開羅老師傅做的，傳給孫子都沒問題！'],
    checks: [
      {
        ask: '這是真的貝殼嗎？',
        say: '老闆把盒子斜著對光：「你看，每片顏色都在變，塑膠不會這樣。」',
        info: '真的珠母貝轉動時會有彩虹般的光澤變化，每片紋路不同；塑膠片顏色均勻、光澤死板，敲起來也比較輕。',
      },
      {
        ask: '這是手工鑲的嗎？',
        say: '老闆指著邊緣：「看這些小縫，是一片一片黏上去的。」',
        info: '手工鑲嵌的貝片大小不一、接縫看得出來；整片印刷貼紙的圖案太過整齊。',
      },
      {
        ask: '裡面是什麼木頭？',
        say: '老闆打開盒子聞一聞：「好木頭，很重，不會變形。」',
        info: '好的盒子用實木，拿起來有份量，抽屜和蓋子開關順。便宜的是合板，邊角容易翹。',
      },
    ],
    tip: '開羅的伊斯蘭區有不少鑲嵌工坊。對光轉一轉看光澤，拿起來掂掂重量，再開始談。',
    estimate: true,
  },
  {
    id: 'backgammon',
    assetId: 'market-backgammon-img',
    icon: '🎲',
    name: '雙陸棋盤',
    unit: '組',
    fair: [20, 50],
    pitch: ['咖啡館大叔每天在玩的，手工鑲嵌！', '棋盤、棋子、骰子全部都有！'],
    checks: [
      {
        ask: '這是什麼遊戲？',
        say: '老闆擺好棋子：「Tawla！埃及每家咖啡館都在玩，我教你！」',
        info: '雙陸（埃及叫 tawla）是兩人擲骰子走棋的遊戲，埃及咖啡館裡常聽到骰子聲。古埃及也有類似的塞尼特棋。',
      },
      {
        ask: '棋子有齊嗎？',
        say: '老闆一顆一顆數：「15 顆白、15 顆黑，兩顆骰子，全部都在。」',
        info: '一組要有黑白各 15 顆棋子和 2 顆骰子。付錢前當面數清楚。',
      },
      {
        ask: '可以帶上飛機嗎？',
        say: '老闆把棋盤闔起來：「看，像手提箱一樣，有扣子。」',
        info: '棋盤可以對折成盒子，放行李箱沒問題。鑲嵌的表面要用布包著，避免刮傷。',
      },
    ],
    tip: '大件的東西議價空間比較大。先問清楚是不是實木、鑲嵌是真貝殼還是塑膠，再談價。',
    estimate: true,
  },
  {
    id: 'statue',
    assetId: 'market-statue-img',
    icon: '🗿',
    name: '法老小雕像',
    unit: '尊',
    fair: [5, 15],
    pitch: ['黑色玄武岩，跟博物館裡的一模一樣！', '圖坦卡門、娜芙蒂蒂，你要哪一個？'],
    checks: [
      {
        ask: '這是石頭還是樹脂？',
        say: '老闆把雕像放到你手上：「重不重？石頭的！」',
        info: '石雕拿起來沉、摸起來涼，底部常看得到石頭的顆粒。樹脂的輕，底部常有灌模留下的平整面或小孔。',
      },
      {
        ask: '這是古董嗎？',
        say: '老闆笑了：「不是不是，古董會讓你坐牢！這是工坊新做的。」',
        info: '埃及禁止買賣和帶出古物。正規的複製品店會開收據，寫明是複製品，出海關比較安心。',
      },
      {
        ask: '這是誰？',
        say: '老闆舉起雕像：「這是娜芙蒂蒂，最美的王后！」',
        info: '最常見的是圖坦卡門、娜芙蒂蒂、阿努比斯和貓神芭絲特，各有不同的故事。',
      },
    ],
    tip: '要「古董」的一律別買。真正的複製品店會開收據，出海關時比較方便。',
    estimate: true,
  },
  {
    id: 'magnet',
    assetId: 'market-magnet-img',
    icon: '🧲',
    name: '冰箱磁鐵（5 個）',
    unit: '組',
    fair: [3, 6],
    pitch: ['金字塔、駱駝、人面獅身，全部都有！', '五個一組，送朋友剛剛好！'],
    checks: [
      {
        ask: '可以自己挑圖案嗎？',
        say: '老闆把整盒倒在桌上：「隨便挑！挑五個。」',
        info: '小紀念品通常可以自己挑款式，一次買越多，平均價格越好談。',
      },
      {
        ask: '這是在埃及做的嗎？',
        say: '老闆眼神飄了一下：「嗯……設計是埃及的。」',
        info: '很多小紀念品其實是進口的。在意的話，可以找標示手工或本地製造的店。',
      },
      {
        ask: '買十個可以更便宜嗎？',
        say: '老闆眼睛一亮：「十個？好啊，我算你朋友價！」',
        info: '小東西最適合整批談價。買多一點，常常能談到幾乎半價。',
      },
    ],
    tip: '小紀念品一次買一大把再談，最划算；送同事朋友很方便。',
    estimate: true,
  },
  {
    id: 'dates',
    assetId: 'market-dates-img',
    icon: '🌴',
    name: '椰棗（500 克）',
    unit: '盒',
    fair: [2, 5],
    pitch: ['錫瓦綠洲來的，甜得像蜂蜜！', '今年新收的，軟軟的！'],
    checks: [
      {
        ask: '可以試吃嗎？',
        say: '老闆拿一顆給你：「吃吃看！軟不軟？甜不甜？」',
        info: '好吃的椰棗表皮有光澤、果肉軟、不會太乾。試吃是正常的，不用不好意思。',
      },
      {
        ask: '這是哪裡產的？',
        say: '老闆拍拍箱子：「錫瓦！沙漠綠洲，最好的椰棗。」',
        info: '埃及是全世界椰棗產量最多的國家之一，西部沙漠的錫瓦綠洲和巴哈利亞綠洲都很有名。',
      },
      {
        ask: '可以帶回台灣嗎？',
        say: '老闆裝進盒子封好：「包好了，坐飛機沒問題。」',
        info: '乾燥加工的椰棗通常可以帶，但新鮮蔬果不能帶入台灣。買有包裝、標示清楚的比較保險，入境記得照規定申報。',
      },
    ],
    tip: '椰棗秤重賣，先問每公斤多少錢。有包裝、標示清楚的比較方便帶回國。',
    estimate: true,
  },
  {
    id: 'slippers',
    assetId: 'market-slippers-img',
    icon: '🥿',
    name: '皮拖鞋',
    unit: '雙',
    fair: [8, 15],
    pitch: ['真皮的，駱駝皮！', '手工縫的，穿一輩子！'],
    checks: [
      {
        ask: '這是真皮嗎？',
        say: '老闆把鞋湊到你鼻子前：「聞聞看，皮的味道！」',
        info: '真皮有皮革的味道，背面摸起來是毛毛的纖維；人造皮背面是布或網，聞起來有塑膠味。',
      },
      {
        ask: '有我的尺寸嗎？',
        say: '老闆翻出一整排：「42？43？你試試！」',
        info: '先試穿，手工皮拖鞋剛開始會比較緊，穿久了會鬆。',
      },
      {
        ask: '縫線是手工的嗎？',
        say: '老闆指著鞋邊：「看，線有粗有細，是手縫的。」',
        info: '手縫的針腳間距不完全一樣、線比較粗；機器縫的線很細、很整齊。',
      },
    ],
    tip: '先聞、先摸背面確認是不是真皮，再試穿。皮拖鞋在亞斯文和路克索的市集都很常見。',
    estimate: true,
  },
  {
    id: 'tshirt',
    assetId: 'market-tshirt-img',
    icon: '👕',
    name: '埃及棉 T 恤',
    unit: '件',
    fair: [5, 10],
    pitch: ['百分之百埃及棉，印你的名字！', '法老圖案，穿回去最有面子！'],
    checks: [
      {
        ask: '真的是埃及棉嗎？',
        say: '老闆把衣服拉一拉：「你看，很厚，很軟，洗不壞！」',
        info: '埃及長纖棉摸起來細滑、有光澤。觀光區的 T 恤多半是一般棉，價格要跟著打折。',
      },
      {
        ask: '圖案洗了會掉嗎？',
        say: '老闆用指甲刮一刮：「不會掉！是好的印刷。」',
        info: '厚厚一層塑膠感的印花，洗幾次容易龜裂。刺繡的比較耐洗。',
      },
      {
        ask: '可以印名字嗎？',
        say: '老闆拿出筆：「可以！象形文字或阿拉伯文，半小時好。」',
        info: '很多店可以現場印名字，價格要一開始就談好，避免做好之後又加價。',
      },
    ],
    tip: '客製化的東西，價錢要在開工前講好、寫下來，避免做好後被加價。',
    estimate: true,
  },
];

export const goodById = new Map(goods.map((g) => [g.id, g]));

/** Round to a friendly dollar amount. */
export const usd = (x: number) => (x < 20 ? Math.max(1, Math.round(x)) : Math.round(x / 5) * 5);

export type Rand = () => number;
const between = (rand: Rand, a: number, b: number) => a + (b - a) * rand();
const pickOne = <T>(rand: Rand, xs: T[]): T => xs[Math.floor(rand() * xs.length) % xs.length];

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
  id: 'warm' | 'tough' | 'sad';
  label: string;
  hello: string[];
  walk: string[];
  counter: string[];
  firm: string[];
  insult: string[];
}

export const personas: Persona[] = [
  {
    id: 'warm',
    label: '熱情的老闆',
    hello: ['「My friend! 歡迎！', '「哈囉！你從哪裡來？台灣？好地方！', '「進來看看，看看不用錢！'],
    walk: ['才走兩步，老闆就追出來：「好好好，{walk}！給你特別價！」', '老闆在後面喊：「等等！{walk}，最後的價格！」'],
    counter: ['老闆拍拍你的肩：「{offer}？朋友，{low}，我們都開心。」', '老闆笑著搖頭：「{offer} 太少了，{low}，好不好？」'],
    firm: ['你走到門口，老闆嘆口氣：「OK，OK，{deal}，就當交個朋友。」', '你轉身要走，老闆拉住你：「好啦，{deal}！下次再來！」'],
    insult: ['老闆還是笑著：「哈哈，你很會開玩笑！」轉身去招呼別的客人。', '老闆把東西收回去：「朋友，這個價錢我連材料都買不到。」'],
  },
  {
    id: 'tough',
    label: '強硬的老闆',
    hello: ['「看就看，價錢很公道。', '老闆坐著沒起身：「', '「我們是固定價格，不過……'],
    walk: ['老闆聳聳肩，等你走到街角才喊：「{walk}，不能再少。」', '老闆不追，只說：「{walk}。別家沒有這個品質。」'],
    counter: ['老闆皺眉：「{offer}？不可能。{low}，最低了。」', '老闆拿出計算機按了按：「{offer} 不行，{low}，不能再少了。」'],
    firm: ['你真的走出店門，過了一會兒老闆才喊：「……{deal}，拿去吧。」', '你把錢收回口袋，老闆終於點頭：「{deal}，只有今天。」'],
    insult: ['老闆直接揮手：「不賣。」', '老闆把東西收回櫃子，不再看你一眼。'],
  },
  {
    id: 'sad',
    label: '可憐的老闆',
    hello: ['「歡迎……今天你是第一個客人，帶給我好運吧！', '「拜託看看，最近觀光客好少……', '「My friend，我家五個孩子，你看看這個……'],
    walk: ['老闆追出來，一臉委屈：「好吧……{walk}，我今天還沒開張。」', '老闆嘆氣：「{walk}，我不賺錢了，只求開張。」'],
    counter: ['老闆捂著胸口：「{offer}？我的孩子要吃飯！最低 {low}。」', '老闆眼眶紅紅：「{offer}……我會破產的。{low}，求求你。」'],
    firm: ['你走到門口，老闆嘆口氣：「唉……{deal}，就當幫我開張。」', '老闆搖搖頭又點點頭：「{deal}……你贏了，我的朋友。」'],
    insult: ['老闆搖搖頭：「你在開玩笑嗎？」轉身去招呼別的客人。', '老闆一臉受傷：「這是手工做的……」不再理你了。'],
  },
];

const LINES = {
  only: ['只要 {open}！」', '今天特價 {open}！」', '給你 {open}，最好的價錢！」', '別人我賣更貴，你 {open}！」'],
  payFull: ['老闆笑得很開心，馬上幫你包好。', '老闆立刻收錢，還送你一杯薄荷茶。', '老闆大聲跟隔壁攤喊了一句阿拉伯語，兩個人都笑了。'],
  payHigh: ['成交！老闆說：「你是我今天最好的朋友。」', '老闆馬上握手：「Deal！你很會買！」', '老闆迅速包好，笑得合不攏嘴。'],
  bundle: ['老闆想了想：「兩{unit} {bundle}，再送你一個小東西。」你們握手成交。', '老闆對著計算機皺眉，最後點頭：「兩{unit} {bundle}，成交。」'],
  fair: ['成交，一{unit} {low}。價格不算差，你也省下不少時間。', '你們握手，一{unit} {low}。老闆看起來很滿意。'],
  tea: ['老闆端來一杯熱紅茶，聊起他爺爺開這家店的故事。最後說：「看在朋友的份上，{walk}。」', '你們喝著薄荷茶聊天，老闆說他表哥住在台北。他拍拍你：「朋友價，{walk}！」'],
  compare: ['老闆瞪大眼睛：「{other}？那是假貨！我的是真的……好啦，{walk}。」', '老闆擺擺手：「別家是機器做的。不過……給你 {walk}。」'],
};
const CHOICES = {
  buy: ['好，我買了！', '就這個價錢，包起來！', 'OK，成交！'],
  walk: ['笑著說「La, shukran」，往外走', '搖搖頭，說「Ghaly awi（太貴了）」', '說「我再逛逛」，轉身離開'],
  tea: ['坐下來喝杯茶聊聊', '接過老闆遞來的茶'],
  compare: ['「隔壁那家只要 {other}」', '「我剛剛在別家看到 {other}」'],
  offer: ['出價 {offer}', '「{offer}，怎麼樣？」', '伸出手指比 {offer}'],
  insult: ['出價 {insult}', '「{insult}，不能再多」', '笑著說「{insult}？」'],
  high: ['出價 {high}', '「那就 {high} 吧」'],
  bundle: ['買兩{unit}，算 {bundle}', '「兩{unit} {bundle}，好嗎？」', '再拿一{unit}，兩{unit}一起 {bundle}'],
  firm: ['「{deal}，不然就算了」，準備離開', '「{deal} 是我的最後價格」', '把 {deal} 現金拿出來放桌上'],
  acceptWalk: ['好，{walk}', '「好吧，{walk} 就 {walk}。」', '點頭：{walk}'],
  acceptLow: ['好，{low}', '「好吧，{low}。」', '點頭：{low}'],
};

/** Replace `{name}` with values; prices get a $ sign, `unit` is plain text. */
function fill(t: string, vars: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = vars[k];
    if (v === undefined) return m;
    return typeof v === 'number' ? `$${v}` : v;
  });
}

export const START = 'start';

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
  const side: Choice | null =
    persona.id === 'warm'
      ? { label: line(CHOICES.tea), next: 'tea' }
      : rand() < 0.6
        ? { label: line(CHOICES.compare), next: 'compare' }
        : null;
  const lowered = (say: string): Node => ({
    say,
    ask: p.walk,
    choices: shuffled([
      { label: line(CHOICES.offer), next: 'counter' },
      { label: line(CHOICES.insult), next: 'insult' },
      { label: line(CHOICES.acceptWalk), next: 'payHigh' },
    ]),
  });
  return {
    prices: p,
    persona,
    check,
    nodes: {
      start: {
        say: `${line(persona.hello)}這${g.unit}${g.name}，${pickOne(rand, g.pitch)}${line(LINES.only)}`,
        ask: p.open,
        choices: shuffled([
          { label: line(CHOICES.buy), next: 'payFull' },
          { label: check.ask, next: 'check' },
          { label: line(CHOICES.walk), next: 'walk' },
          ...(side ? [side] : []),
        ]),
      },
      payFull: {
        say: line(LINES.payFull),
        grade: 1,
        lesson: '觀光區的第一個開價常是真實價值的三到十倍。先問價、比幾家，再決定。',
      },
      check: {
        say: check.say,
        info: check.info,
        ask: p.open,
        choices: shuffled([
          { label: line(CHOICES.offer), next: 'counter' },
          { label: line(CHOICES.insult), next: 'insult' },
          { label: line(CHOICES.high), next: 'payHigh' },
        ]),
      },
      walk: lowered(line(persona.walk)),
      tea: lowered(line(LINES.tea)),
      compare: lowered(line(LINES.compare)),
      insult: {
        say: line(persona.insult),
        grade: 0,
        lesson: '出價太低會讓對方覺得不被尊重。先想清楚東西大概值多少，從比它低一點的價錢開始談。',
      },
      payHigh: {
        say: line(LINES.payHigh),
        grade: 1,
        lesson: '只殺一點點就成交，通常還是付多了。開價可能是真實價值的好幾倍，可以再多來回幾次。',
      },
      counter: {
        say: line(persona.counter),
        ask: p.low,
        choices: shuffled([
          { label: line(CHOICES.bundle), next: 'bundle' },
          { label: line(CHOICES.firm), next: 'firm' },
          { label: line(CHOICES.acceptLow), next: 'fair' },
        ]),
      },
      bundle: {
        say: line(LINES.bundle),
        grade: 3,
        lesson: '買多件一起談、讓對方也有面子，常常能拿到好價錢。',
      },
      firm: {
        say: line(persona.firm),
        grade: 3,
        lesson: '說出底價、態度友善但真的願意走開，是最有效的議價方式。',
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
export function endings(nodes: Record<string, Node>, from = START, seen = new Set<string>()): string[] {
  const n = nodes[from];
  if (!n) throw new Error(`missing node ${from}`);
  if (!n.choices?.length) return [from];
  if (seen.has(from)) throw new Error(`loop at ${from}`);
  seen.add(from);
  return n.choices.flatMap((c) => endings(nodes, c.next, new Set(seen)));
}
