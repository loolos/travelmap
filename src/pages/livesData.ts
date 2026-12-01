/** 三個埃及人的一生: three fictional commoners living through real events. Only the real history is marked (📜 史實 + sources). */
import type { Choice, Ending, Stats } from '../games/lives';
import type { DayLink } from './dayData';

export interface LifeSource {
  title: string;
  url?: string;
}

export interface LifeEvent {
  id: string;
  /** e.g. 「16 歲」 */
  age: string;
  /** e.g. 「前 51 年」 or 「胡夫在位中期」 */
  year: string;
  icon: string;
  /** Headline (≤ 14 字). */
  title: string;
  /** The situation (≤ 60 字). */
  text: string;
  /** Hard times that land whatever is chosen (shown up front so the player can plan). */
  pressure?: Partial<Stats>;
  choices: Choice[];
  /** The real history behind the event. */
  fact?: { text: string; sources: LifeSource[] };
  links?: DayLink[];
}

export type Backdrop = 'pyramid' | 'temple' | 'dam';

export interface Life {
  id: string;
  name: string;
  icon: string;
  /** 2–6 字 */
  tag: string;
  years: string;
  /** Timeline era this life belongs to. */
  eraId: string;
  backdrop: Backdrop;
  /** Who they are, shown before the first event (≤ 40 字). */
  intro: string;
  /** What ⭐ stands for in this life (≤ 4 字). */
  wish: string;
  /** Each slot is one event; a slot with several alternatives draws one at random each playthrough. */
  slots: LifeEvent[][];
  endings: Ending[];
  /** The life ends early when 🍞 or ❤️ hits zero. */
  fails: { food: Ending; family: Ending };
}

const W = (t: string) => `https://en.wikipedia.org/wiki/${t}`;

const kai: Life = {
  id: 'kai',
  name: '卡伊',
  icon: '🔺',
  tag: '蓋金字塔',
  years: '約前 2570 年前後',
  eraId: 'old-kingdom',
  backdrop: 'pyramid',
  intro: '三角洲農家的孩子。這一年，國王胡夫的金字塔正蓋到一半。',
  wish: '手藝',
  slots: [
    [
      {
        id: 'kai-call',
        age: '15 歲',
        year: '胡夫在位中期',
        icon: '📜',
        title: '村長點了我的名字',
        text: '尼羅河漲水，田都淹了。村長說：今年輪到你，去吉薩幫國王蓋金字塔。',
        pressure: { family: -1 },
        choices: [
          { label: '興奮地出發', result: '第一次離開村子，船順著河往南，看到遠方一座白色的山正在長高。', effects: { wish: 1 } },
          { label: '帶上媽媽的護身符', result: '媽媽把一個小小的荷魯斯之眼綁在你手上，叫你平安回來。', effects: { family: 1 } },
          { label: '多背一袋椰棗', result: '路上你把椰棗分給同船的人，很快就交到了朋友。', effects: { food: 1 } },
        ],
        fact: {
          text: '考古學家認為金字塔不是奴隸蓋的，而是輪班的農民和常駐的工匠。很多人是在泛濫季田裡沒事做時，被分批徵來服勞役，做完一段時間再換下一批。',
          sources: [{ title: 'Heit el-Ghurab（金字塔工人城）', url: W('Heit_el-Ghurab') }, { title: 'Corvée（勞役）', url: W('Corv%C3%A9e') }],
        },
        links: [{ kind: 'activity', id: 'pyramid-build' }],
      },
    ],
    [
      {
        id: 'kai-gang',
        age: '15 歲',
        year: '胡夫在位中期',
        icon: '👷',
        title: '分到哪一隊？',
        text: '工頭把新來的人分隊。每隊都有響亮的名字，你這隊叫「胡夫之友」。',
        choices: [
          { label: '去拉石頭', result: '十幾個人拉一架木橇，前面有人往沙上潑水。累，但吃得最多。', effects: { food: 1 } },
          { label: '跟石匠當學徒', result: '老石匠教你用銅鑿和石錘把石塊打平。你的手磨出了水泡。', effects: { wish: 1 }, flag: 'mason' },
          { label: '進麵包坊', result: '每天天沒亮就把麵糊倒進陶模裡烤，全隊的麵包都靠你。', effects: { food: 1, family: 1 } },
        ],
        fact: {
          text: '大金字塔國王墓室上方的減壓房裡，留著工人用紅顏料寫的隊名，例如「胡夫之友」。工人以隊為單位，一隊再分成幾個小組。',
          sources: [{ title: 'Great Pyramid of Giza', url: W('Great_Pyramid_of_Giza') }],
        },
        links: [{ kind: 'activity', id: 'khufu-interior' }],
      },
    ],
    [
      {
        id: 'kai-food',
        age: '16 歲',
        year: '胡夫在位中期',
        icon: '🍖',
        title: '工人城的晚餐',
        text: '收工了。工人城裡有麵包、啤酒，今天居然還有烤牛肉。',
        choices: [
          { label: '大口吃肉', result: '在村裡一年也吃不到幾次肉。你吃得很飽，隔天力氣特別大。', effects: { food: 1 } },
          { label: '省下麵包帶回家', result: '你把麵包曬乾收好，等換班時帶回去給弟妹。', effects: { family: 1 } },
          { label: '拿啤酒換一把鑿子', result: '一個老工人用他的舊鑿子跟你換了兩罐啤酒。', effects: { wish: 1, food: -1 } },
        ],
        fact: {
          text: '金字塔南邊挖出了工人城，有成排的麵包坊、宿舍，還有大量牛、羊的骨頭。估計每天要供應數千人的肉，工人吃得比一般農民好。',
          sources: [{ title: 'Heit el-Ghurab', url: W('Heit_el-Ghurab') }, { title: 'Ancient Egyptian cuisine', url: W('Ancient_Egyptian_cuisine') }],
        },
        links: [{ kind: 'food', id: 'aish-shamsi' }],
      },
    ],
    [
      {
        id: 'kai-merer',
        age: '18 歲',
        year: '胡夫第 27 年左右',
        icon: '⛵',
        title: '上了梅勒的船',
        text: '你被調去督察梅勒的船隊，從對岸的圖拉採石場，把白石灰岩運到吉薩。',
        pressure: { food: -1 },
        choices: [
          { label: '努力划槳', result: '一趟來回要好幾天。你的肩膀變寬了，梅勒記住了你的名字。', effects: { food: 1 } },
          { label: '偷看梅勒記帳', result: '梅勒每天在莎草紙上寫字。他看你好奇，教你認了幾個符號。', effects: { wish: 1 } },
          { label: '晚上在船上看星星', result: '河上很涼，同伴教你認哪顆星星是不會落下的「不滅之星」。', effects: { family: 1 } },
        ],
        fact: {
          text: '2013 年在紅海岸的 Wadi al-Jarf 港口，找到了督察梅勒的工作日誌，是目前最古老的寫字莎草紙。上面記著他的船隊在胡夫第 27 年左右，從圖拉運石灰岩到吉薩，主管是胡夫的同父異母兄弟安赫哈夫。',
          sources: [{ title: 'Diary of Merer（梅勒日誌）', url: W('Diary_of_Merer') }, { title: 'Wadi al-Jarf', url: W('Wadi_al-Jarf') }],
        },
        links: [{ kind: 'place', id: 'giza-khufu' }],
      },
      {
        id: 'kai-count',
        age: '18 歲',
        year: '胡夫第 27 年左右',
        icon: '🐄',
        title: '國王派人來數牛',
        text: '換班回村，剛好碰上國王的官員來數全村的牛，要算今年該繳多少。',
        pressure: { food: -1 },
        choices: [
          { label: '老實報數', result: '官員點點頭，在板子上記了一筆。今年的稅不算太重。', effects: { family: 1 } },
          { label: '把小牛趕去躲', result: '你把兩頭小牛藏進蘆葦叢裡。省了一點稅，但心裡一直怕被發現。', effects: { food: 1 }, risk: { chance: 0.4, text: '小牛叫了一聲，被官員發現！罰的比原本的稅還多。', effects: { food: -2 } } },
          { label: '幫官員記數', result: '你在工地學過幾個數字符號，官員很驚訝，讓你幫忙。', effects: { wish: 1 } },
        ],
        fact: {
          text: '古王國每兩年左右全國數一次牛，用來課稅，年份也用「第幾次數牛」來記。梅勒日誌就寫著「第 13 次數牛之後那年」，大約是胡夫在位第 27 年。',
          sources: [{ title: 'Diary of Merer', url: W('Diary_of_Merer') }],
        },
      },
    ],
    [
      {
        id: 'kai-hurt',
        age: '19 歲',
        year: '胡夫晚年',
        icon: '🩹',
        title: '手臂斷了',
        text: '一塊石頭滑下坡道，壓到你的手臂。痛得說不出話。',
        pressure: { food: -1 },
        choices: [
          { label: '讓工地醫生接骨', result: '醫生把骨頭拉正，用木板和亞麻布綁緊。幾個月後，手臂長好了。', effects: { family: 1 } },
          { label: '念咒求神保佑', result: '你握著護身符念了一整晚。醫生還是來幫你綁了夾板，傷慢慢好了。', effects: { wish: 1 } },
          { label: '綁著布繼續做', result: '你不想被扣口糧，咬牙繼續做。手臂好了，但下雨天總會痠。', effects: { food: 1, family: -1 }, risk: { chance: 0.35, text: '傷口發炎發燒，你在床上躺了一個月。', effects: { family: -1 } } },
        ],
        fact: {
          text: '吉薩工人墓地的骨骼上，可以看到許多癒合的骨折、用夾板固定的痕跡，甚至有人截肢後還活了很多年，表示工人受傷有人照顧。',
          sources: [{ title: 'Ancient Egyptian medicine', url: W('Ancient_Egyptian_medicine') }, { title: 'Edwin Smith Papyrus（外傷醫書）', url: W('Edwin_Smith_Papyrus') }],
        },
      },
    ],
    [
      {
        id: 'kai-stay',
        age: '20 歲',
        year: '胡夫晚年',
        icon: '🏘️',
        title: '回家，還是留下？',
        text: '這一班做完了。工頭說：手巧的人可以留下來當長工。',
        choices: [
          { label: '回村種田', result: '水退了，你回家撒種子，把在吉薩學到的事講給全村聽。', effects: { family: 1 } },
          { label: '留下當工匠', result: '你搬進工人城，從此不用輪班，每天跟石頭和銅鑿在一起。', effects: { wish: 1, family: -1 }, flag: 'stay' },
          { label: '跟船隊出海', result: '你跟著船隊去紅海岸，再渡海到西奈採銅礦。海比尼羅河大太多了。', effects: { wish: 1 }, flag: 'sea', risk: { chance: 0.3, text: '回程遇上風浪，船翻了，你抱著木板漂了一夜才被救起。', effects: { family: -1, food: -1 } } },
        ],
        fact: {
          text: '除了輪班的農民，金字塔工地也有一批常駐的專業工匠。Wadi al-Jarf 港口則是胡夫時代派船去西奈半島採銅和綠松石的地方。',
          sources: [{ title: 'Wadi al-Jarf', url: W('Wadi_al-Jarf') }, { title: 'Giza pyramid complex', url: W('Giza_pyramid_complex') }],
        },
      },
    ],
    [
      {
        id: 'kai-marry',
        age: '24 歲',
        year: '胡夫晚年',
        icon: '💍',
        title: '該成家了',
        text: '媽媽託人說親。在古埃及，兩個人搬到一起住，就算結婚了。',
        pressure: { food: -1 },
        choices: [
          { label: '娶同村的女孩', result: '她會織亞麻布，也很會跟鄰居講價。家裡熱鬧起來了。', effects: { family: 1 } },
          { label: '娶麵包師的女兒', result: '她家在工人城做麵包，從此你家不缺吃的。', effects: { food: 1 } },
          { label: '再等幾年', result: '你把心思都放在手藝上，晚上還在練刻字。', effects: { wish: 1 } },
        ],
        fact: {
          text: '古埃及的結婚沒有宗教儀式，兩人同住、建立家庭就算成婚。女性可以擁有財產，離婚時也能帶走自己的嫁妝。',
          sources: [{ title: 'Women in ancient Egypt', url: W('Women_in_ancient_Egypt') }],
        },
      },
      {
        id: 'kai-flood',
        age: '24 歲',
        year: '胡夫晚年',
        icon: '🌊',
        title: '今年河水太少',
        text: '尼羅河漲得不夠高，很多田沒淹到水，收成一定不好。',
        pressure: { food: -1 },
        choices: [
          { label: '去工地多領口糧', result: '你多做一班，用口糧撐過了這一年。', effects: { food: 1 } },
          { label: '全家一起挖水渠', result: '你們把河水引到高一點的田。累壞了，但全家都在一起。', effects: { family: 1 } },
          { label: '去神廟獻供', result: '你獻上一罐啤酒給河神哈皮，祈求明年水多一點。', effects: { wish: 1 }, risk: { chance: 0.5, text: '隔年河水還是不夠，家裡的存糧見底了。', effects: { food: -1 } } },
        ],
        fact: {
          text: '尼羅河每年的漲水高度決定收成和稅收。古埃及人用水位計（尼羅河水尺）量水位，水太低會鬧饑荒，太高會沖毀村子。',
          sources: [{ title: 'Nilometer', url: W('Nilometer') }],
        },
        links: [{ kind: 'activity', id: 'nile-year' }],
      },
    ],
    [
      {
        id: 'kai-done',
        age: '25 歲',
        year: '胡夫晚年',
        icon: '✨',
        title: '最後一塊白石',
        text: '外層最後一批磨亮的白石灰岩放上去了。整座金字塔在太陽下發亮。',
        choices: [
          { label: '擠到前面看', result: '陽光照在白石上，亮得睜不開眼。你知道裡面有你打過的石頭。', effects: { wish: 1 } },
          { label: '跑回家說給家人聽', result: '孩子們聽得眼睛發亮，吵著長大也要去吉薩。', effects: { family: 1 } },
          { label: '去喝慶功啤酒', result: '全隊喝到半夜，工頭還多發了麵包和魚乾。', effects: { food: 1 } },
        ],
        fact: {
          text: '大金字塔原本包著一層磨亮的圖拉白石灰岩，遠看會反光。中世紀時大多被拆去蓋開羅，現在只剩底部少數幾塊。',
          sources: [{ title: 'Great Pyramid of Giza', url: W('Great_Pyramid_of_Giza') }],
        },
        links: [{ kind: 'activity', id: 'giza-scale' }],
      },
    ],
    [
      {
        id: 'kai-king',
        age: '28 歲',
        year: '胡夫死後',
        icon: '🚣',
        title: '國王去世了',
        text: '胡夫過世了。工地上傳說，國王要坐大船去天上，跟著太陽航行。',
        pressure: { food: -1 },
        choices: [
          { label: '去幫忙埋大船', result: '你們把拆開的雪松木船一塊塊放進石坑，再用大石板蓋起來。', effects: { wish: 1 } },
          { label: '跟去新國王的工地', result: '新國王要蓋自己的金字塔。有經驗的人到哪裡都需要。', effects: { food: 1 } },
          { label: '回村過日子', result: '你回到三角洲種田，閒時在院子教孩子用小鑿子刻石頭。', effects: { family: 1 } },
        ],
        fact: {
          text: '1954 年在大金字塔旁的石坑裡，找到一艘拆開的雪松木大船，共 1,224 塊。這艘「胡夫船」重新組裝後，現在放在大埃及博物館。',
          sources: [{ title: 'Khufu ship', url: W('Khufu_ship') }],
        },
        links: [{ kind: 'artifact', id: 'khufu-boat' }],
      },
    ],
    [
      {
        id: 'kai-tomb',
        age: '55 歲',
        year: '卡夫拉、孟卡拉時代',
        icon: '⚱️',
        title: '準備自己的墳',
        text: '老了，該想想來世了。工人可以葬在金字塔旁邊的山坡上。',
        pressure: { family: -1 },
        choices: [
          { label: '在金字塔旁蓋小墓', result: '你用泥磚和碎石蓋了一座小墳，能永遠看著自己參與的金字塔。', effects: { wish: 1 } },
          { label: '刻上名字和職稱', result: '你請書記在石板上刻：「卡伊，石匠」。名字留下，人就不會被忘記。', effects: { wish: 1 } },
          { label: '葬在家人旁邊', result: '你決定回到三角洲，和爸媽葬在一起。', effects: { family: 1 } },
        ],
        fact: {
          text: '1990 年代在金字塔南邊找到工人墓地，有數百座小墳。有些刻著「金字塔側面監工」之類的職稱，墓裡放著麵包和啤酒罐，讓死者在來世也有得吃。',
          sources: [{ title: 'Giza pyramid complex', url: W('Giza_pyramid_complex') }],
        },
        links: [{ kind: 'role', id: 'artisan' }],
      },
    ],
  ],
  endings: [
    { id: 'kai-master', icon: '🔨', title: '金字塔的石匠師傅', text: '你一輩子在吉薩打石頭，最後葬在國王的金字塔旁。', flag: 'stay', min: { wish: 4 } },
    { id: 'kai-sea', icon: '🌊', title: '去過大海的人', text: '你見過紅海和西奈的銅礦山。村裡的孩子最愛聽你講海上的故事。', flag: 'sea' },
    { id: 'kai-elder', icon: '👴', title: '三角洲的老爺爺', text: '你回到家鄉，兒孫滿堂。每年泛濫季，你都會跟孩子講吉薩的事。', min: { family: 4 } },
    { id: 'kai-plain', icon: '🌾', title: '平凡又踏實的一生', text: '你種過田、拉過石頭，金字塔裡有幾塊石頭是你的汗水。' },
  ],
  fails: {
    food: { id: 'kai-starve', icon: '🥀', title: '荒年裡倒下了', text: '那幾年糧食實在不夠，你病倒了，再也沒有起來。家人把你葬在村邊的沙地裡。' },
    family: { id: 'kai-alone', icon: '🕯️', title: '孤單的石匠', text: '你離家太久，身體也被石頭磨壞了。沒有人照顧，你一個人在工人城走完了一生。' },
  },
};

const taset: Life = {
  id: 'taset',
  name: '塔塞特',
  icon: '🏺',
  tag: '女王時代',
  years: '前 65–20 年左右',
  eraId: 'ptolemaic',
  backdrop: 'temple',
  intro: '底比斯附近釀酒人家的女兒。統治埃及的是說希臘語的托勒密家族。',
  wish: '自立',
  slots: [
    [
      {
        id: 'taset-buchis',
        age: '14 歲',
        year: '前 51 年',
        icon: '🐂',
        title: '新的神牛來了',
        text: '赫爾蒙提斯要迎接新的聖牛布希斯。聽說年輕的女王會親自來。',
        choices: [
          { label: '擠到河邊看女王', result: '遠遠看到一艘華麗的船，大家都在歡呼。你記住了這一天。', effects: { wish: 1 } },
          { label: '在人群裡賣啤酒', result: '人太多了，帶去的啤酒一下就賣光。', effects: { food: 1 } },
          { label: '帶弟妹一起去', result: '你一手牽一個，讓他們騎在肩上看聖牛。', effects: { family: 1 } },
        ],
        fact: {
          text: '赫爾蒙提斯（今阿爾曼特）的布希斯聖牛石碑記載，前 51 年克麗奧佩脫拉七世即位不久，親自護送新的聖牛。這可能只是頌揚女王的套話，但也可能是她剛即位時的真實巡行。',
          sources: [{ title: 'Buchis', url: W('Buchis') }, { title: 'Cleopatra', url: W('Cleopatra') }],
        },
      },
    ],
    [
      {
        id: 'taset-grain',
        age: '15 歲',
        year: '前 50 年',
        icon: '🌾',
        title: '麥子只准運去首都',
        text: '王宮下令：中埃及的糧食只能運到亞歷山大，違者處死。村裡糧價飛漲。',
        pressure: { food: -1 },
        choices: [
          { label: '把麥子藏好', result: '你和爸爸把幾袋麥子埋在屋子底下，撐過了冬天。', effects: { food: 1 }, risk: { chance: 0.3, text: '有人告密，官兵搜出麥子全部沒收。', effects: { food: -2 } } },
          { label: '改用大麥釀酒', result: '大麥比較便宜，你試出一種新配方，客人說還不錯。', effects: { wish: 1 } },
          { label: '分糧給鄰居', result: '隔壁家的孩子餓得哭，你們分了一點出去。鄰居一直記得。', effects: { family: 1, food: -1 } },
        ],
        fact: {
          text: '前 50 年 10 月，以克麗奧佩脫拉和托勒密十三世名義發布的敕令（BGU VIII 1730）規定，中埃及的穀物只准運往亞歷山大，違者處死。當時正逢尼羅河水位低、糧食短缺。',
          sources: [{ title: 'Cleopatra', url: W('Cleopatra') }, { title: 'BGU VIII 1730（前 50 年糧食敕令）' }],
        },
      },
    ],
    [
      {
        id: 'taset-greek',
        age: '16 歲',
        year: '前 49 年',
        icon: '✍️',
        title: '要不要學希臘文？',
        text: '官府、收稅、打官司都用希臘文。會寫希臘字的人，到哪裡都吃香。',
        choices: [
          { label: '去學希臘文', result: '你每天抄寫荷馬的句子。手很痠，但開始看得懂公告了。', effects: { wish: 1, food: -1 }, flag: 'greek' },
          { label: '學埃及世俗體', result: '老書記教你寫世俗體，以後自己的契約自己就看得懂。', effects: { wish: 1 } },
          { label: '專心學釀酒', result: '媽媽把配方都教給你：麵包發酵、加椰棗、過濾。', effects: { food: 1 } },
        ],
        fact: {
          text: '托勒密王朝是雙語社會：政府和希臘人用希臘文，埃及人之間的契約多用世俗體。羅塞塔石碑（前 196 年）就同時刻了象形文字、世俗體和希臘文。',
          sources: [{ title: 'Demotic (Egyptian)', url: W('Demotic_(Egyptian)') }, { title: 'Rosetta Stone', url: W('Rosetta_Stone') }],
        },
        links: [{ kind: 'glyph', id: 'cartouche' }],
      },
    ],
    [
      {
        id: 'taset-marry',
        age: '18 歲',
        year: '前 47 年',
        icon: '📃',
        title: '寫結婚契約',
        text: '有人來提親。埃及人結婚要先寫好契約，寫清楚錢和財產怎麼算。',
        pressure: { family: -1 },
        choices: [
          { label: '寫明嫁妝歸我', result: '契約上寫著：要是離婚，嫁妝全數還給你。你安心多了。', effects: { wish: 1 } },
          { label: '嫁給鄰村漁夫', result: '他老實又勤快，每天帶魚回家。', effects: { family: 1 } },
          { label: '嫁給希臘老兵', result: '他退伍後分到一塊地，家裡吃穿不愁，只是語言要慢慢磨合。', effects: { food: 1 } },
        ],
        fact: {
          text: '出土的世俗體婚約顯示，埃及妻子可以擁有自己的財產，契約會寫明離婚時丈夫要歸還嫁妝，甚至要付贍養。托勒密王朝也有許多希臘老兵分到土地，娶了埃及女子。',
          sources: [{ title: 'Women in ancient Egypt', url: W('Women_in_ancient_Egypt') }, { title: 'Ptolemaic Kingdom', url: W('Ptolemaic_Kingdom') }],
        },
      },
    ],
    [
      {
        id: 'taset-famine',
        age: '23 歲',
        year: '前 42 年',
        icon: '🥀',
        title: '河水又不漲了',
        text: '連續幾年尼羅河水位太低，又鬧瘟疫。街上有人餓倒。',
        pressure: { food: -1, family: -1 },
        choices: [
          { label: '去領救濟糧', result: '地方首長開倉放糧，你排了半天，領到全家幾天的麥子。', effects: { family: 1 } },
          { label: '用酒換糧', result: '你把存的啤酒拿去換麥子，酒坊的底子幾乎沒了。', effects: { food: 1, wish: -1 }, risk: { chance: 0.3, text: '換來的麥子一半是沙子，被騙了。', effects: { food: -1 } } },
          { label: '幫忙煮粥分人', result: '你在神廟前幫忙煮粥。認識了很多人，以後都成了客人。', effects: { wish: 1 } },
        ],
        fact: {
          text: '前 39 年底比斯的一塊石碑（卡利馬科斯敕令，OGIS 194）表揚地方首長卡利馬科斯，說他在連年饑荒和瘟疫時拿出糧食救濟百姓。前 40 年代後期，尼羅河確實多次水位偏低。',
          sources: [{ title: 'OGIS 194（卡利馬科斯敕令，前 39 年）' }, { title: 'Cleopatra', url: W('Cleopatra') }],
        },
      },
      {
        id: 'taset-tax',
        age: '23 歲',
        year: '前 42 年',
        icon: '💰',
        title: '收稅的人又來了',
        text: '包稅人上門，要收的比去年多一大截。隔壁一家已經連夜跑了。',
        pressure: { food: -1 },
        choices: [
          { label: '咬牙照付', result: '家裡少了一大筆錢，但日子還算平靜。', effects: { food: -1, family: 1 } },
          { label: '逃進神廟避難', result: '你們躲進有庇護權的神廟。收稅的人不能進去抓人，等風頭過了再回家。', effects: { food: 1 }, flag: 'asylum', risk: { chance: 0.35, text: '回家時發現田已經被別人接手，只好重新租地。', effects: { food: -1, family: -1 } } },
          { label: '用希臘文申訴', result: '你寫了一封請願書給官員。過了幾個月，稅竟然減了一些。', effects: { wish: 1 } },
        ],
        fact: {
          text: '托勒密時代稅很重，交不出稅的農民常常棄田逃走，稱為「退隱」（anachoresis）。有些神廟有庇護權，逃進去的人官府不能抓。很多百姓也寫希臘文請願書向官員陳情。',
          sources: [{ title: 'Anachoresis', url: W('Anachoresis') }, { title: 'Right of asylum', url: W('Right_of_asylum') }],
        },
      },
    ],
    [
      {
        id: 'taset-feast',
        age: '25 歲',
        year: '前 40 年',
        icon: '🛶',
        title: '美好相會節',
        text: '丹德拉的哈索爾女神像要坐船去艾德芙，探望她的丈夫荷魯斯。河上滿是船。',
        choices: [
          { label: '搭船跟著去', result: '一路上唱歌、跳舞、喝酒，你第一次走進艾德芙的大神廟。', effects: { wish: 1 } },
          { label: '在岸邊賣啤酒', result: '節慶就是生意最好的時候，你賣了平常一個月的量。', effects: { food: 1 } },
          { label: '全家在岸邊看', result: '孩子們拍手看著神船經過，丈夫把最小的扛在肩上。', effects: { family: 1 } },
        ],
        fact: {
          text: '艾德芙神廟牆上記載「美好相會節」：每年哈索爾的神像從丹德拉坐船南下，到艾德芙和荷魯斯相會約兩週。艾德芙神廟在前 57 年才全部完工，是托勒密時代的建築。',
          sources: [{ title: 'Temple of Edfu', url: W('Temple_of_Edfu') }],
        },
        links: [{ kind: 'place', id: 'edfu' }],
      },
    ],
    [
      {
        id: 'taset-shop',
        age: '28 歲',
        year: '前 37 年',
        icon: '🍺',
        title: '開自己的酒坊',
        text: '你的啤酒在街坊間很有名。有人願意借錢給你開店。',
        choices: [
          { label: '借錢開店', result: '你簽了借據，租下一間有大陶缸的屋子。門口掛上自己的招牌。', effects: { wish: 1, food: -1 }, flag: 'shop', risk: { chance: 0.35, text: '第一年一缸酒酸掉了，債主天天上門。', effects: { food: -2 } } },
          { label: '和丈夫一起做', result: '他負責搬貨、你負責釀，兩個人一起把生意做起來。', effects: { family: 1 } },
          { label: '繼續幫人釀', result: '不冒險，每個月領固定的麥子和錢。', effects: { food: 1 } },
        ],
        fact: {
          text: '托勒密時代的莎草紙裡，常看到女性買賣土地、出租房子、放貸。用希臘法簽約時女性要有男性監護人，但依埃及法，她們可以自己出面。',
          sources: [{ title: 'Women in ancient Egypt', url: W('Women_in_ancient_Egypt') }],
        },
        links: [{ kind: 'activity', id: 'market-bargain' }],
      },
    ],
    [
      {
        id: 'taset-sign',
        age: '32 歲',
        year: '前 33 年',
        icon: '🖋️',
        title: '女王簽了一個字',
        text: '從亞歷山大傳來消息：女王給一個羅馬將軍免了所有的稅。',
        pressure: { food: -1 },
        choices: [
          { label: '羅馬人憑什麼！', result: '你和客人們抱怨了一整晚。可是自己的稅，一分也沒少。', effects: { wish: 1 } },
          { label: '不關我的事', result: '你專心釀酒。王宮的事，離底比斯太遠了。', effects: { food: 1 } },
          { label: '寫信問首都的弟弟', result: '弟弟在亞歷山大當水手，回信說羅馬的船越來越多了。', effects: { family: 1 } },
        ],
        fact: {
          text: '一張前 33 年的莎草紙，給羅馬將軍卡尼狄烏斯免除進出口稅和土地稅。文末有一個希臘字「γινέσθωι」（照辦），有學者認為是克麗奧佩脫拉的親筆。',
          sources: [{ title: 'Cleopatra', url: W('Cleopatra') }, { title: 'P. Bingen 45（前 33 年）' }],
        },
      },
      {
        id: 'taset-sick',
        age: '32 歲',
        year: '前 33 年',
        icon: '🐊',
        title: '孩子發高燒',
        text: '最小的孩子病了好幾天。有人說去康翁波向鱷魚神索貝克求，也有人說找希臘醫生。',
        pressure: { family: -1 },
        choices: [
          { label: '去康翁波神廟', result: '你在神廟過夜祈禱，祭司給了護身符。幾天後燒退了。', effects: { family: 1 } },
          { label: '請希臘醫生', result: '醫生開了藥草和放血。花了不少錢，孩子慢慢好了。', effects: { family: 1, food: -1 } },
          { label: '用祖傳的草藥', result: '媽媽教過你的蜂蜜和草藥方，竟然真的有用。', effects: { wish: 1 }, risk: { chance: 0.4, text: '草藥沒有用，孩子病得更重，拖了很久才好。', effects: { family: -1 } } },
        ],
        fact: {
          text: '康翁波雙神廟主要建於托勒密王朝，一邊祭鱷魚神索貝克，一邊祭大荷魯斯。當時希臘醫學和埃及的神廟醫療並存，生病的人常到神廟祈求治癒。',
          sources: [{ title: 'Kom Ombo', url: W('Kom_Ombo') }],
        },
        links: [{ kind: 'place', id: 'kom-ombo' }],
      },
    ],
    [
      {
        id: 'taset-rome',
        age: '35 歲',
        year: '前 30 年',
        icon: '🦅',
        title: '女王死了',
        text: '海戰輸了，女王在亞歷山大自盡。羅馬的屋大維成了埃及的新主人。',
        choices: [
          { label: '為女王哀悼', result: '你在神廟點了一盞油燈。三百年的托勒密王朝，就這樣結束了。', effects: { family: 1 } },
          { label: '打聽新規矩', result: '你請會希臘文的朋友念公告給你聽，提早知道羅馬人要怎麼收稅。', effects: { wish: 1 } },
          { label: '照常開門做生意', result: '不管誰當王，人總要喝啤酒。當天的生意一樣好。', effects: { food: 1 } },
        ],
        fact: {
          text: '前 31 年 9 月阿克提姆海戰，安東尼和克麗奧佩脫拉戰敗。前 30 年 8 月女王自盡，埃及成為羅馬行省，直接歸屋大維（後來的奧古斯都）管轄，大量糧食運往羅馬。',
          sources: [{ title: 'Battle of Actium', url: W('Battle_of_Actium') }, { title: 'Egypt (Roman province)', url: W('Egypt_(Roman_province)') }],
        },
      },
    ],
    [
      {
        id: 'taset-old',
        age: '50 歲',
        year: '約前 15 年',
        icon: '🧓',
        title: '羅馬時代的老年',
        text: '現在每個埃及男人都要繳人頭稅。你的頭髮白了，也該想想以後了。',
        pressure: { family: -1 },
        choices: [
          { label: '把店交給女兒', result: '你把配方和老主顧都交給女兒。她比你還會做生意。', effects: { family: 1 } },
          { label: '寫下遺囑契約', result: '你找書記寫下遺囑，財產怎麼分寫得清清楚楚。', effects: { wish: 1 } },
          { label: '捐一缸酒給神廟', result: '祭司把你的名字記在捐獻名單上，節慶時大家都喝到你的酒。', effects: { food: 1 } },
        ],
        fact: {
          text: '奧古斯都時代開始對埃及人徵收人頭稅（laographia），住在城裡的希臘人可以少繳，埃及鄉下人要繳全額。埃及女性也常立遺囑，把財產分給兒女。',
          sources: [{ title: 'Egypt (Roman province)', url: W('Egypt_(Roman_province)') }],
        },
      },
    ],
  ],
  endings: [
    { id: 'taset-brewer', icon: '🍺', title: '底比斯的酒坊老闆娘', text: '你的招牌掛了三十年。從女王到羅馬皇帝，大家都喝過你的啤酒。', flag: 'shop', min: { wish: 4 } },
    { id: 'taset-letters', icon: '✍️', title: '會兩種文字的女人', text: '你會讀希臘文公告，也會寫埃及契約，街坊有事都來找你。', flag: 'greek', min: { wish: 4 } },
    { id: 'taset-family', icon: '👨‍👩‍👧', title: '兒孫滿堂', text: '亂世裡，一家人始終在一起。孫子們最愛聽你講女王的船。', min: { family: 4 } },
    { id: 'taset-plain', icon: '🌅', title: '熬過亂世', text: '饑荒、戰爭、改朝換代，你都撐過來了。尼羅河還是照樣流。' },
  ],
  fails: {
    food: { id: 'taset-starve', icon: '🥀', title: '饑荒那一年', text: '連年的低水位和重稅，讓家裡一粒麥子也不剩。那個冬天，你沒能撐過去。' },
    family: { id: 'taset-alone', icon: '🕯️', title: '一個人的酒坊', text: '家人病的病、走的走。你守著空蕩蕩的屋子，再也沒心思釀酒。' },
  },
};

const hamid: Life = {
  id: 'hamid',
  name: '哈米德',
  icon: '🌊',
  tag: '大壩年代',
  years: '1942–2010 年左右',
  eraId: 'republic',
  backdrop: 'dam',
  intro: '亞斯文南邊努比亞村子的男孩，家就在尼羅河邊，牆上畫滿了彩色圖案。',
  wish: '讀書',
  slots: [
    [
      {
        id: 'hamid-radio',
        age: '10 歲',
        year: '1952 年',
        icon: '📻',
        title: '收音機裡的革命',
        text: '全村唯一的收音機在村長家。大人說：國王被趕走了！',
        choices: [
          { label: '跑去聽收音機', result: '你擠在大人中間，聽到廣播說軍官們接管了國家。', effects: { wish: 1 } },
          { label: '幫爸爸撒網', result: '河上很安靜，好像什麼都沒變。晚餐有一大條魚。', effects: { food: 1 } },
          { label: '陪奶奶在家', result: '奶奶說：國王換來換去，尼羅河還是一樣。', effects: { family: 1 } },
        ],
        fact: {
          text: '1952 年 7 月 23 日，納賽爾領導的「自由軍官」發動政變，沙達特在廣播中宣讀聲明。三天後法魯克國王退位離開埃及，次年埃及成為共和國。',
          sources: [{ title: 'Egyptian revolution of 1952', url: W('Egyptian_revolution_of_1952') }],
        },
      },
    ],
    [
      {
        id: 'hamid-school',
        age: '11 歲',
        year: '1953 年',
        icon: '🏫',
        title: '村裡蓋了學校',
        text: '新政府說每個孩子都要上學，而且不用學費。',
        pressure: { food: -1 },
        choices: [
          { label: '每天走路上學', result: '你沿著河走一個小時去上學，第一次學會寫自己的名字。', effects: { wish: 1 } },
          { label: '去亞斯文讀書', result: '你寄住在亞斯文的叔叔家，學校更大，可是很想家。', effects: { wish: 1, family: -1 }, flag: 'study' },
          { label: '留在家放羊', result: '家裡需要人手。你很會放羊，羊群越來越大。', effects: { food: 1 } },
        ],
        fact: {
          text: '納賽爾時期大力推動免費教育，學校和學生人數大增。1962 年起，大學也免學費。',
          sources: [{ title: 'Gamal Abdel Nasser', url: W('Gamal_Abdel_Nasser') }],
        },
      },
    ],
    [
      {
        id: 'hamid-suez',
        age: '14 歲',
        year: '1956 年',
        icon: '🚢',
        title: '運河是我們的了',
        text: '納賽爾在廣播裡宣布：蘇伊士運河收歸國有！全國都在歡呼。',
        pressure: { family: -1 },
        choices: [
          { label: '跟大家上街', result: '村裡的人敲著鼓遊行，你喊到嗓子都啞了。', effects: { wish: 1 } },
          { label: '擔心會打仗', result: '爸爸說英國和法國不會甘心。果然幾個月後就打起來了。', effects: { family: 1 } },
          { label: '問老師什麼是運河', result: '老師在地圖上畫給你看：船從地中海直接開到紅海。', effects: { wish: 1 } },
        ],
        fact: {
          text: '1956 年 7 月 26 日，納賽爾在亞歷山大演講時宣布運河國有化，演講中一提到「雷賽布」這個暗號，部隊就去接管運河公司。同年 10 月英、法、以色列出兵，後來在美蘇壓力下撤軍。',
          sources: [{ title: 'Suez Crisis', url: W('Suez_Crisis') }],
        },
        links: [{ kind: 'place', id: 'suez-canal' }],
      },
      {
        id: 'hamid-umm',
        age: '14 歲',
        year: '1956 年',
        icon: '🎙️',
        title: '星期四晚上的歌',
        text: '每個月第一個星期四晚上，烏姆·庫勒蘇姆的演唱會會在收音機裡直播。',
        choices: [
          { label: '擠在咖啡館聽', result: '一首歌唱了一個多小時，大人們聽到流淚。', effects: { wish: 1 } },
          { label: '全家圍著聽', result: '媽媽泡了一壺甜茶，全家人靜靜聽到半夜。', effects: { family: 1 } },
          { label: '趁街上沒人去捕魚', result: '整個村子都在聽歌，河上只有你一條小船，魚特別多。', effects: { food: 1 } },
        ],
        fact: {
          text: '歌后烏姆·庫勒蘇姆從 1930 年代起，每月第一個星期四舉行演唱會並由電台直播，播出時街上幾乎空無一人。1975 年她的葬禮有數百萬人參加。',
          sources: [{ title: 'Umm Kulthum', url: W('Umm_Kulthum') }],
        },
        links: [{ kind: 'food', id: 'shai' }],
      },
    ],
    [
      {
        id: 'hamid-dam',
        age: '18 歲',
        year: '1960 年',
        icon: '🏗️',
        title: '大壩開工了',
        text: '亞斯文要蓋一座超大的水壩。工地在招工，薪水比捕魚好很多。',
        choices: [
          { label: '去工地開卡車', result: '你學會開蘇聯的大卡車，一天到晚載石頭。', effects: { food: 1 }, risk: { chance: 0.25, text: '卡車在坡道上翻了，你斷了兩根肋骨。', effects: { family: -1 } } },
          { label: '繼續讀書', result: '你決定考大學。也許有一天，你也能當工程師。', effects: { wish: 1 }, flag: 'study' },
          { label: '留在家幫忙', result: '爸爸的腰不好，你接下了家裡的船和田。', effects: { family: 1 } },
        ],
        fact: {
          text: '亞斯文高壩 1960 年 1 月動工，由蘇聯提供貸款和工程師，高峰時有三萬多名埃及工人。1970 年完工，形成世界最大的人工湖之一：納瑟湖。',
          sources: [{ title: 'Aswan Dam', url: W('Aswan_Dam') }, { title: 'Lake Nasser', url: W('Lake_Nasser') }],
        },
        links: [{ kind: 'place', id: 'aswan-high-dam' }],
      },
    ],
    [
      {
        id: 'hamid-leave',
        age: '21 歲',
        year: '1963 年',
        icon: '🏚️',
        title: '村子要被淹了',
        text: '水壩蓋好後，河水會淹掉整個努比亞。政府說：全村要搬到北邊去。',
        pressure: { family: -1, food: -1 },
        choices: [
          { label: '拆下牆上的瓷盤', result: '你把門上裝飾用的彩色瓷盤一個個拆下，包好帶走。', effects: { family: 1 } },
          { label: '幫鄰居打包', result: '老人們捨不得走，你幫他們把家當搬上船。', effects: { food: 1 } },
          { label: '記下村裡的歌', result: '你請老人唱努比亞的老歌，把歌詞一句句寫下來。', effects: { wish: 1 } },
        ],
        fact: {
          text: '1963–64 年，約五萬名埃及努比亞人被遷離家鄉，安置到康翁波附近的「新努比亞」，蘇丹那邊的努比亞人也被遷走。努比亞傳統房子有圓頂、彩繪牆，常把瓷盤嵌在門上當裝飾。',
          sources: [{ title: 'Nubians', url: W('Nubians') }, { title: 'Lake Nasser', url: W('Lake_Nasser') }],
        },
        links: [{ kind: 'activity', id: 'nubia-flood' }],
      },
    ],
    [
      {
        id: 'hamid-new',
        age: '22 歲',
        year: '1964 年',
        icon: '🏠',
        title: '新努比亞的新家',
        text: '新村子離河很遠，房子是一排排水泥屋，連村名都是舊的。',
        pressure: { food: -1 },
        choices: [
          { label: '把牆畫上花紋', result: '你和朋友們把白牆畫上舊村的圖案，看起來比較像家了。', effects: { wish: 1 } },
          { label: '去甘蔗田工作', result: '附近的甘蔗田缺人，你每天去砍甘蔗。', effects: { food: 1 } },
          { label: '陪老人說話', result: '奶奶每天都在問：河在哪裡？你只好陪她坐著聊天。', effects: { family: 1 } },
        ],
        fact: {
          text: '新努比亞的村子沿用舊村名，但離尼羅河很遠，房子小又熱，很多人很難適應。直到今天，許多努比亞人仍在爭取回到湖邊的祖地。',
          sources: [{ title: 'Nubians', url: W('Nubians') }],
        },
        links: [{ kind: 'place', id: 'kom-ombo' }],
      },
    ],
    [
      {
        id: 'hamid-divert',
        age: '22 歲',
        year: '1964 年',
        icon: '💥',
        title: '尼羅河改道了',
        text: '納賽爾和蘇聯領導人赫魯雪夫一起按下按鈕，炸開堤防，讓河水改道。',
        choices: [
          { label: '擠到前面看', result: '一聲巨響，河水轉進新的水道。你這輩子都忘不了。', effects: { wish: 1 } },
          { label: '加班領獎金', result: '那天全工地加班，你領到一個月的獎金。', effects: { food: 1 }, risk: { chance: 0.3, text: '連續加班累倒了，獎金全拿去看醫生。', effects: { food: -1 } } },
          { label: '寫信回家', result: '你寫信給新努比亞的家人：我們的河，今天改道了。', effects: { family: 1 } },
        ],
        fact: {
          text: '1964 年 5 月 14 日，納賽爾和赫魯雪夫一起出席高壩第一階段完工典禮，炸開圍堰，讓尼羅河流進新挖的引水渠。',
          sources: [{ title: 'Aswan Dam', url: W('Aswan_Dam') }],
        },
        links: [{ kind: 'activity', id: 'dam-control' }],
      },
      {
        id: 'hamid-temple',
        age: '23 歲',
        year: '1965 年',
        icon: '🗿',
        title: '幫忙搬神廟',
        text: '阿布辛貝的大神廟也會被淹。外國工程師要把它切成一塊塊，搬到山上。',
        pressure: { family: -1 },
        choices: [
          { label: '去當搬運工', result: '你小心地把一塊刻著法老臉的大石塊吊上卡車。', effects: { food: 1 }, flag: 'temple', risk: { chance: 0.25, text: '吊索鬆脫，石塊擦過你的腿，休養了好幾個月。', effects: { family: -1, food: -1 } } },
          { label: '幫工程師翻譯', result: '你會一點英文，被找去幫瑞典工程師和工人溝通。', effects: { wish: 1 }, flag: 'temple' },
          { label: '回家陪家人', result: '你回新努比亞，幫家裡蓋了一間新房。', effects: { family: 1 } },
        ],
        fact: {
          text: '1964–68 年，聯合國教科文組織發起國際救援，把阿布辛貝神廟切成一千多塊，往上搬了約 65 公尺重新組裝。這次行動也催生了後來的世界遺產制度。',
          sources: [{ title: 'Abu Simbel', url: W('Abu_Simbel') }, { title: 'International Campaign to Save the Monuments of Nubia', url: W('International_Campaign_to_Save_the_Monuments_of_Nubia') }],
        },
        links: [{ kind: 'activity', id: 'abu-simbel-move' }],
      },
    ],
    [
      {
        id: 'hamid-1967',
        age: '25 歲',
        year: '1967 年',
        icon: '📰',
        title: '六天就輸了',
        text: '和以色列的戰爭只打了六天，埃及丟了西奈。納賽爾在電視上說他要辭職。',
        pressure: { family: -1 },
        choices: [
          { label: '上街要他留下', result: '全國的人都湧上街頭喊：「別走！」第二天他宣布留任。', effects: { wish: 1 } },
          { label: '打聽當兵的朋友', result: '你托人到處問，終於收到他平安的消息。', effects: { family: 1 } },
          { label: '默默回去上班', result: '大壩還沒完工，你只想把手上的工作做好。', effects: { food: 1 } },
        ],
        fact: {
          text: '1967 年 6 月的六日戰爭，埃及失去西奈半島。6 月 9 日納賽爾宣布辭職，數百萬民眾上街要求他留下，他隔天便收回辭呈。',
          sources: [{ title: 'Six-Day War', url: W('Six-Day_War') }, { title: 'Gamal Abdel Nasser', url: W('Gamal_Abdel_Nasser') }],
        },
      },
    ],
    [
      {
        id: 'hamid-1970',
        age: '28 歲',
        year: '1970 年',
        icon: '🕊️',
        title: '大壩完工，總統走了',
        text: '這年夏天大壩終於完工。九月，收音機傳來納賽爾心臟病過世的消息。',
        choices: [
          { label: '搭火車去送葬', result: '開羅街上全是人，大家哭著跟在靈車後面。', effects: { wish: 1 } },
          { label: '看看不再淹水的田', result: '第一次，田不用等河水退。一年可以種兩三次。', effects: { food: 1 } },
          { label: '帶孩子看大湖', result: '湖大得像海，你指著南邊說：爺爺的村子在那下面。', effects: { family: 1 } },
        ],
        fact: {
          text: '亞斯文高壩 1970 年 7 月完工。同年 9 月 28 日納賽爾心臟病過世，10 月 1 日在開羅的葬禮估計有約五百萬人送行。',
          sources: [{ title: 'Gamal Abdel Nasser', url: W('Gamal_Abdel_Nasser') }, { title: 'Aswan Dam', url: W('Aswan_Dam') }],
        },
        links: [{ kind: 'activity', id: 'nile-floodplain' }],
      },
    ],
    [
      {
        id: 'hamid-old',
        age: '60 歲',
        year: '2002 年',
        icon: '👴',
        title: '大壩下的晚年',
        text: '大壩帶來了電和安穩的收成，河也不再漲水了。孫子問你：以前的河是什麼樣子？',
        pressure: { family: -1 },
        choices: [
          { label: '帶孫子坐船遊湖', result: '你們坐船往南，你指著水面說：老家就在這下面。', effects: { family: 1 } },
          { label: '教孫子努比亞語', result: '學校只教阿拉伯語。你每天晚上教孫子幾句努比亞話。', effects: { wish: 1 } },
          { label: '開一家小雜貨店', result: '有了電，就能開冰箱賣冰汽水。生意一直不錯。', effects: { food: 1 } },
        ],
        fact: {
          text: '高壩讓埃及不再受水災和旱災威脅，也提供大量電力，但肥沃的淤泥被攔在湖裡，下游農田開始依賴化肥。努比亞語至今仍在家庭中流傳，但會說的年輕人越來越少。',
          sources: [{ title: 'Aswan Dam', url: W('Aswan_Dam') }, { title: 'Nubian languages', url: W('Nubian_languages') }],
        },
        links: [{ kind: 'place', id: 'aswan' }],
      },
    ],
  ],
  endings: [
    { id: 'hamid-engineer', icon: '👷', title: '努比亞來的工程師', text: '你讀完大學，回到亞斯文管理水壩。你知道這座壩的好，也知道它的代價。', flag: 'study', min: { wish: 4 } },
    { id: 'hamid-mover', icon: '🗿', title: '搬過神廟的人', text: '每次電視上播阿布辛貝，你都會跟孫子說：那塊石頭是我搬的。', flag: 'temple' },
    { id: 'hamid-family', icon: '🏡', title: '新努比亞的大家長', text: '家搬走了，但一家人都還在。你家的牆，畫得比舊村還漂亮。', min: { family: 4 } },
    { id: 'hamid-plain', icon: '🌊', title: '河邊長大的人', text: '你見過尼羅河漲水，也見過它被大壩擋住。兩種河，你都記得。' },
  ],
  fails: {
    food: { id: 'hamid-broke', icon: '🎒', title: '離鄉討生活', text: '債越欠越多，你只好丟下一切，到開羅的工地打零工，再也沒能回到河邊。' },
    family: { id: 'hamid-alone', icon: '🕯️', title: '斷了線的風箏', text: '搬家、工地、戰爭，你和家人越來越遠。老了以後，身邊一個人也沒有。' },
  },
};

export const lives: Life[] = [kai, taset, hamid];
export const lifeById = new Map(lives.map((l) => [l.id, l]));
