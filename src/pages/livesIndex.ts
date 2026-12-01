/** Tiny index of 三個埃及人的一生 for pages that only link to it (keeps the story text out of their bundle). Checked against livesData in tests. */
export const lifeLinks = [
  { id: 'kai', name: '卡伊', eraId: 'old-kingdom' },
  { id: 'taset', name: '塔塞特', eraId: 'ptolemaic' },
  { id: 'hamid', name: '哈米德', eraId: 'republic' },
];
export const lifeByEra = new Map(lifeLinks.map((l) => [l.eraId, l]));
