/** 神話與小故事：每則是一條短漫畫（4–7 格），掛在相關景點的「相關」裡。 */

/** A cast member: a deity id from deities.json (shows its picture), or an emoji stand-in with a name. */
export type Actor = string | { e: string; n: string };

export interface Panel {
  cast: Actor[];
  caption: string;
  say?: string;
  /** A hieroglyph shown big next to the cast. */
  glyph?: string;
}

export type MythKind = '神話' | '古代故事' | '書與電影';

export interface Myth {
  id: string;
  title: string;
  icon: string;
  kind: MythKind;
  /** Hook shown above the first panel. */
  question: string;
  panels: Panel[];
  /** Shown after the last panel: where to see it, and a version note. */
  outro: string[];
  /** Places whose 相關 row shows this story (≤2 stories per place). */
  placeIds: string[];
  /** Lives as an interaction inside a place instead of on the myths page. */
  activityId?: string;
}

const HORUS_SET: Panel[] = [
  { cast: ['osiris', 'isis'], caption: '很久以前，歐西里斯是埃及的好國王，和妻子伊西斯一起教人民種田、過好日子。' },
  { cast: ['seth'], caption: '他的弟弟賽特很嫉妒，想自己當國王。', say: '誰躺得進這個漂亮箱子，箱子就送給誰！' },
  { cast: ['seth', 'osiris'], caption: '歐西里斯一躺進去，賽特就蓋上蓋子，把箱子丟進尼羅河。' },
  { cast: ['isis'], caption: '伊西斯走遍各地，終於把丈夫找回來，用魔法讓他短暫醒來，後來生下兒子荷魯斯。' },
  { cast: ['osiris', 'isis'], caption: '歐西里斯從此到冥界當王，審判死去的人。伊西斯把小荷魯斯藏在三角洲的沼澤裡長大。' },
  { cast: ['horus', 'seth'], caption: '荷魯斯長大後向賽特挑戰，要拿回父親的王位。打了好多回合，賽特弄傷了他的一隻眼睛。', say: '王位是我父親的！' },
  { cast: ['horus'], caption: '智慧之神托特治好了這隻眼睛。它成了代表完整與平安的「荷魯斯之眼」，人們把它做成護身符。', glyph: '𓂀' },
  { cast: ['horus'], caption: '眾神最後判荷魯斯贏。他成為埃及的王，之後每一位法老都被看作「人間的荷魯斯」。' },
];

export const myths: Myth[] = [
  {
    id: 'horus-set',
    title: '荷魯斯與賽特',
    icon: '🦅',
    kind: '神話',
    question: '為什麼艾德夫神殿到處都是老鷹？',
    panels: HORUS_SET,
    outro: [],
    placeIds: [],
    activityId: 'horus-set-comic',
  },
  {
    id: 'ra-boat',
    title: '太陽船的夜航',
    icon: '☀️',
    kind: '神話',
    question: '太陽下山以後，去了哪裡？',
    panels: [
      { cast: ['ra'], caption: '白天，太陽神拉坐著「白日之船」，從東到西划過天空。', say: '出航！' },
      { cast: ['ra'], caption: '傍晚太陽落到西方地平線下，拉換上「夜之船」，駛進冥界的河。夜晚一共有十二個小時，就是十二道關卡。' },
      { cast: ['ra', { e: '🐍', n: '阿佩普' }], caption: '每晚最危險的時刻：巨蛇阿佩普張口要吞掉太陽船，讓世界永遠黑暗。' },
      { cast: ['seth', { e: '🐍', n: '阿佩普' }], caption: '站在船頭擋蛇的，竟然是賽特！他力氣最大，一矛刺向阿佩普。在這個故事裡，壞蛋也有用處。', say: '退下！' },
      { cast: ['osiris', 'ra'], caption: '半夜，拉在冥界深處與歐西里斯相會，兩位神合而為一，太陽重新得到力量。' },
      { cast: [{ e: '🪲', n: '凱布利' }], caption: '天亮時，太陽變成聖甲蟲凱布利，從東方地平線推著太陽滾出來。新的一天開始了。' },
    ],
    outro: [
      '帝王谷很多法老墓的牆上，畫的就是這趟夜航：一格一格的冥界時辰、船、蛇和各種守門的神。法老希望自己死後跟著太陽船一起重生。',
      '在墓裡找找看黃色天空下的船，和被切成好幾段的大蛇。',
    ],
    placeIds: ['valley-of-the-kings'],
  },
  {
    id: 'isis-name',
    title: '伊西斯偷名字',
    icon: '🐍',
    kind: '神話',
    question: '最聰明的女神，怎麼騙到太陽神的秘密？',
    panels: [
      { cast: ['ra'], caption: '太陽神拉年紀大了，走路會晃，嘴角還會流口水。祂有很多名字，但最有力量的真名誰都不知道。' },
      { cast: ['isis'], caption: '伊西斯想要那份力量。她偷偷撿起拉滴在地上的口水，和泥土揉在一起，捏成一條蛇。' },
      { cast: ['ra', { e: '🐍', n: '泥蛇' }], caption: '她把蛇放在拉每天散步的路上。蛇一口咬下，拉痛得大叫，全身像著火一樣。' },
      { cast: ['isis', 'ra'], caption: '伊西斯走過來說：只要告訴我你的真名，我就能解毒。', say: '說出名字，你就活得下去。' },
      { cast: ['ra'], caption: '拉先報了一長串別的名字，可是一點用都沒有。最後痛得受不了，只好把真名悄悄傳進伊西斯心裡。' },
      { cast: ['isis'], caption: '毒解了。從此伊西斯成為最厲害的魔法女神，連太陽神的秘密都在她手裡。' },
    ],
    outro: [
      '這個咒語抄在三千多年前的紙草上，抄寫的人就住在幫帝王谷鑿墓的工匠村。當時被蠍子或蛇咬傷，就念這個故事來治病。',
      '名字在古埃及很重要：知道真名就能控制對方，所以法老的名字要圍在王名圈裡保護起來。',
    ],
    placeIds: ['valley-of-the-kings'],
  },
  {
    id: 'eye-of-ra',
    title: '拉之眼與紅色啤酒',
    icon: '🦁',
    kind: '神話',
    question: '一群獅子女神，怎麼被啤酒救了世界？',
    panels: [
      { cast: ['ra'], caption: '拉當國王當到老了，人類開始在背後說壞話，還想造反。' },
      { cast: ['ra', 'hathor'], caption: '拉很生氣，派出自己的「眼睛」去懲罰人類。這隻眼睛化成溫柔的哈托爾女神出發了。' },
      { cast: [{ e: '🦁', n: '塞赫麥特' }], caption: '一到人間，她變成兇猛的母獅子塞赫麥特，越打越停不下來。', say: '還不夠！' },
      { cast: ['ra'], caption: '拉後悔了，可是說停也沒用。他派人到亞斯文的象島，取來紅色的赭石粉。' },
      { cast: [{ e: '🍺', n: '紅啤酒' }], caption: '人們把紅粉加進七千罐啤酒，趁夜倒滿田野。天亮時，整片地像一片血湖。' },
      { cast: [{ e: '🦁', n: '塞赫麥特' }], caption: '母獅子以為是血，大口喝光，醉得呼呼大睡。' },
      { cast: ['hathor'], caption: '醒來後她變回溫柔的哈托爾。人類得救了，從此每年都辦「酒醉節」紀念她。' },
    ],
    outro: [
      '卡納克神殿南邊的穆特神殿區，阿蒙霍特普三世放了好幾百尊獅頭女神塞赫麥特像，有人說是為了一年每天各拜一尊，求她別發怒。很多現在散在世界各地的博物館。',
      '在卡納克北邊的小小普塔神殿裡，還站著一尊黑色的塞赫麥特，光從屋頂小洞照在她臉上。',
    ],
    placeIds: ['karnak'],
  },
  {
    id: 'khnum-famine',
    title: '克努姆與七年饑荒',
    icon: '🏺',
    kind: '古代故事',
    question: '尼羅河連續七年不漲水，國王怎麼辦？',
    panels: [
      { cast: ['khnum'], caption: '公羊頭的克努姆在陶輪上捏出每個人和他的靈魂，祂也守著尼羅河的源頭。' },
      { cast: [{ e: '👑', n: '左塞爾王' }], caption: '傳說在左塞爾王的時代，尼羅河連續七年沒有漲水。糧倉空了，人民在街上哭。', say: '河水去哪了？' },
      { cast: [{ e: '📜', n: '伊姆霍特普' }], caption: '國王問聰明的大臣伊姆霍特普：河水從哪裡來？他翻遍古書回答：在南方的象島，由克努姆掌管。' },
      { cast: ['khnum', { e: '👑', n: '左塞爾王' }], caption: '那晚國王夢見克努姆，祂說：好好供奉我，我就打開河水的門。', say: '水會再來。' },
      { cast: [{ e: '🌊', n: '尼羅河' }], caption: '國王把象島一帶的土地和收成獻給克努姆的神殿。隔年洪水回來了，田裡又長滿麥子。' },
    ],
    outro: [
      '這個故事刻在亞斯文塞赫勒島的一塊大岩石上，叫「饑荒碑」。其實是兩千多年後的托勒密時代才刻的，克努姆的祭司藉古代名王的故事，證明神殿應該擁有那片土地。',
      '伊斯納神殿也是獻給克努姆的。',
    ],
    placeIds: ['aswan', 'esna-lock'],
  },
  {
    id: 'nile-tears',
    title: '伊西斯的眼淚',
    icon: '💧',
    kind: '神話',
    question: '尼羅河每年夏天為什麼會漲水？',
    panels: [
      { cast: ['isis', 'osiris'], caption: '歐西里斯被賽特害死後，伊西斯坐在河邊，為丈夫哭個不停。' },
      { cast: ['isis'], caption: '她的眼淚一滴一滴落進尼羅河，河水就一天天漲起來，漫過兩岸的田。' },
      { cast: [{ e: '🧔', n: '哈比' }], caption: '大肚子的河神哈比住在亞斯文瀑布下的洞裡，從那裡把水倒進埃及。祂挺著肚子、捧著食物，象徵豐收。' },
      { cast: [{ e: '🌾', n: '黑土' }], caption: '退水後，田裡留下一層肥沃的黑泥。古埃及人管自己的國家叫「凱美特」，意思就是黑土地。' },
      { cast: [{ e: '🌙', n: '落淚之夜' }], caption: '後來的埃及人在每年六月過「落淚之夜」，相信那晚天上落下一滴淚，河水就開始漲了。' },
    ],
    outro: [
      '真正的原因是衣索比亞高原的夏季季風雨，雨水沖下青尼羅河，帶來黑泥。亞斯文大壩在 1970 年蓋好以後，埃及就再也沒有每年的洪水了。',
      '想看一年四季的河水怎麼變，可以玩尼羅河頁的「尼羅河的一年」。',
    ],
    placeIds: ['nile'],
  },
  {
    id: 'shipwrecked-sailor',
    title: '遇難水手與蛇王',
    icon: '🏝️',
    kind: '古代故事',
    question: '四千年前的水手，在紅海遇到了什麼？',
    panels: [
      { cast: [{ e: '⛵', n: '大船' }], caption: '一艘長一百二十肘的大船載著一百二十名最勇敢的水手，出海去採礦。' },
      { cast: [{ e: '🌊', n: '暴風' }], caption: '海上突然颳起暴風，掀起八肘高的浪。船沉了，只有一個水手抱著木頭漂到小島上。' },
      { cast: [{ e: '🧑', n: '水手' }], caption: '島上有無花果、葡萄、魚和鳥，什麼都不缺。他吃飽後生火拜神，忽然聽見像打雷一樣的聲音。' },
      { cast: [{ e: '🐍', n: '蛇王' }], caption: '一條三十肘長的大蛇游過來，全身金鱗、眉毛是青金石。', say: '是誰把你帶到我的島上？' },
      { cast: [{ e: '🐍', n: '蛇王' }, { e: '🧑', n: '水手' }], caption: '蛇王沒有吃他，反而安慰他：我的家人都被天上掉下的星星燒死了，我都撐過來了。四個月後會有船來接你。' },
      { cast: [{ e: '⛵', n: '船' }, { e: '🎁', n: '禮物' }], caption: '船真的來了。蛇王送他沒藥、香料、象牙和狒狒。水手一離開，小島就沉進海裡，再也找不到了。' },
    ],
    outro: [
      '這是世界上最古老的冒險故事之一，寫在中王國時期（約四千年前）的紙草上，現在收藏在俄羅斯聖彼得堡。',
      '故事裡的海就是紅海：古埃及人從紅海岸邊出發，去西奈採礦、去「蓬特」換香料。',
    ],
    placeIds: ['redsea', 'hurghada'],
  },
  {
    id: 'punt',
    title: '女王的香料船隊',
    icon: '🌳',
    kind: '古代故事',
    question: '女法老派船去了一個神秘國度，帶回什麼？',
    panels: [
      { cast: [{ e: '👑', n: '哈特謝普蘇特' }], caption: '約西元前 1470 年，女法老哈特謝普蘇特說：阿蒙神要我派船去「蓬特」，神之地。', say: '把香樹帶回來！' },
      { cast: [{ e: '⛵', n: '船隊' }], caption: '五艘大船從紅海岸出發，一路向南。蓬特大概在今天的厄利垂亞、蘇丹或索馬利亞一帶。' },
      { cast: [{ e: '🛖', n: '蓬特村' }], caption: '蓬特人住在高腳屋裡，用梯子爬上去。歡迎他們的是蓬特國王和身材很壯的王后。' },
      { cast: [{ e: '🐒', n: '狒狒' }, { e: '🌳', n: '乳香樹' }], caption: '回程船上擠滿寶貝：連根帶土裝在籃子裡的乳香樹、黃金、烏木、豹皮，還有爬來爬去的狒狒。' },
      { cast: [{ e: '👑', n: '哈特謝普蘇特' }], caption: '女王把乳香樹種在自己的神殿前，再把整趟旅程刻在牆上給後人看。' },
    ],
    outro: [
      '這些浮雕就在路克索西岸哈特謝普蘇特神殿（代爾巴哈里）的第二層柱廊，看得到高腳屋、魚、狒狒和那位王后。神殿前還留著當年種樹的樹坑。',
    ],
    placeIds: ['luxor', 'redsea'],
  },
  {
    id: 'khufu-magicians',
    title: '胡夫王與魔法師',
    icon: '🪄',
    kind: '古代故事',
    question: '蓋大金字塔的國王，最愛聽什麼？',
    panels: [
      { cast: [{ e: '👑', n: '胡夫王' }], caption: '胡夫王覺得無聊，叫王子們輪流講魔法師的故事給他聽。', say: '再講一個！' },
      { cast: [{ e: '🚣', n: '划船的宮女' }], caption: '第一個故事：胡夫的父親斯尼夫魯王坐船遊湖，二十個宮女替他划槳。' },
      { cast: [{ e: '🐟', n: '魚形墜飾' }], caption: '一個宮女的綠松石魚墜子掉進湖裡，她哭著不划了。' },
      { cast: [{ e: '🧙', n: '祭司' }, { e: '🌊', n: '湖水' }], caption: '祭司念了咒語，把半邊湖水像折布一樣疊到另一半上面。他走下湖底撿回墜子，再把水放回去。' },
      { cast: [{ e: '🧓', n: '傑迪' }], caption: '王子說：現在還有一位魔法師叫傑迪，一百一十歲，每天吃五百個麵包、一隻牛腿、喝一百罐啤酒。' },
      { cast: [{ e: '🧓', n: '傑迪' }, { e: '🪿', n: '鵝' }], caption: '傑迪來到宮裡，把一隻鵝的頭切下，念咒後頭又接回去，鵝站起來嘎嘎叫。胡夫想拿犯人試，傑迪拒絕了：不可以拿人來試。', say: '人不行。' },
    ],
    outro: [
      '這些故事寫在「韋斯特卡紙草」上，在胡夫死後好幾百年才寫下的民間故事，現在收藏在柏林。',
      '有趣的是，後世故事常把胡夫寫成有點任性的國王，跟他留下的巨大金字塔形成對比。',
    ],
    placeIds: ['giza-khufu'],
  },
  {
    id: 'sinuhe',
    title: '逃亡者辛努海',
    icon: '🏃',
    kind: '古代故事',
    question: '古埃及最紅的小說，主角為什麼要逃跑？',
    panels: [
      { cast: [{ e: '🧑', n: '辛努海' }], caption: '辛努海是王宮裡的官員。有一天他偷聽到老國王突然去世的消息，嚇壞了。' },
      { cast: [{ e: '🏃', n: '辛努海' }], caption: '他怕被捲進宮廷鬥爭，連夜逃跑，躲過邊境的「統治者之牆」，往東邊的沙漠跑。' },
      { cast: [{ e: '🏜️', n: '沙漠' }], caption: '在沙漠裡他渴到喉嚨像著火，以為自己要死了。幸好遇到遊牧民族，給他水和牛奶。' },
      { cast: [{ e: '🧑', n: '辛努海' }, { e: '🗡️', n: '大力士' }], caption: '他在異國娶妻生子、當上首領。有個大力士向他挑戰，他一箭射中對方脖子，贏得全部財產。' },
      { cast: [{ e: '🧓', n: '老辛努海' }], caption: '年紀大了，他最想的是死後能葬在埃及。新國王辛努塞爾特一世寫信原諒他，叫他回家。', say: '我想回家。' },
      { cast: [{ e: '🧓', n: '老辛努海' }, { e: '👑', n: '國王' }], caption: '他回到王宮，洗澡、剃鬍子、換上亞麻衣，國王還送他一座金字塔墓。' },
    ],
    outro: [
      '這個故事在古埃及紅了好幾百年，學生練字常抄它，所以留下很多抄本，出土過寫在陶片上的版本。',
      '卡納克神殿裡的「白色禮拜堂」，就是故事裡那位國王辛努塞爾特一世蓋的。',
      '他逃跑時經過的苦湖一帶，就在今天蘇伊士運河的中段。',
    ],
    placeIds: ['karnak', 'suez-canal'],
  },
  {
    id: 'death-on-nile',
    title: '尼羅河謀殺案幕後',
    icon: '🔎',
    kind: '書與電影',
    question: '一本推理小說，怎麼讓亞斯文變成觀光景點？',
    panels: [
      { cast: [{ e: '✍️', n: '克莉絲蒂' }], caption: '1933 年冬天，推理小說作家阿嘉莎・克莉絲蒂和考古學家丈夫來到埃及，搭明輪蒸汽船沿尼羅河旅行。' },
      { cast: [{ e: '🚢', n: '蘇丹號' }], caption: '她搭的船叫「蘇丹號」，一艘老式的明輪船。這趟旅程給了她靈感。' },
      { cast: [{ e: '📚', n: '小說' }], caption: '1937 年，《尼羅河謀殺案》出版：一場尼羅河遊輪之旅、一群各懷心事的乘客，和大偵探白羅。' },
      { cast: [{ e: '🏨', n: '老瀑布飯店' }], caption: '書裡出現了亞斯文的老瀑布飯店。今天飯店還在，常被說成是小說的舞台，也有以她命名的房間。' },
      { cast: [{ e: '🎬', n: '1978 電影' }], caption: '1978 年拍電影時，劇組真的到埃及，在尼羅河的一艘老明輪船上拍，也到金字塔和卡納克取景。' },
      { cast: [{ e: '🎬', n: '2022 電影' }], caption: '2022 年的新版反而大多在英國攝影棚拍，連阿布辛貝神殿都蓋了一座等大的假的。' },
      { cast: [{ e: '🚢', n: '蘇丹號' }], caption: '那艘蘇丹號整修後，今天還在尼羅河上載客。' },
    ],
    outro: [
      '在亞斯文河邊抬頭，就能看到老瀑布飯店的紅色建築。飯店的露台可以看象島和三角帆船，進去喝下午茶通常要訂位、穿著整齊。',
      '這裡只講書和電影的幕後，不劇透：誰是兇手，請自己讀小說。',
    ],
    placeIds: ['aswan', 'nile'],
  },
];

export const mythById = new Map(myths.map((m) => [m.id, m]));

/** Where a story opens: its own page, or the place interaction it lives in. */
export function mythPath(m: Myth, placeId?: string): string {
  if (m.activityId) return `/place/${placeId ?? 'edfu'}/${m.activityId}`;
  return `/myths/${m.id}`;
}

export const mythsForPlace = (placeId: string) => myths.filter((m) => m.placeIds.includes(placeId));
export const mythsForDeity = (deityId: string) => myths.filter((m) => m.panels.some((p) => p.cast.includes(deityId)));
