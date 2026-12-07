import { goods, shelves, type Good } from "../games/bargain";
import { notes } from "./content";
import type { Note } from "./schema";

/** USD → TWD for the rough guide prices (same rounding idea as the hand-written cards). */
const TWD_PER_USD = 31;
const twd = (usd: number) => Math.round((usd * TWD_PER_USD) / 10) * 10;

/** The 紀念品圖鑑 card id for a bargain good: its hand-written card, or one made from the game data. */
export const souvenirNoteId = (g: Good) => g.noteId ?? `sv-g-${g.id}`;

/** Cards for bargain goods that have no hand-written card. */
const made: Note[] = goods
  .filter((g) => !g.noteId)
  .map((g) => ({
    id: souvenirNoteId(g),
    regionId: "souvenirs",
    icon: g.icon,
    title: g.name,
    body: g.tip,
    assetId: g.assetId,
    area: g.shelf,
    price: {
      lowUsd: g.fair[0],
      highUsd: g.fair[1],
      lowTwd: twd(g.fair[0]),
      highTwd: twd(g.fair[1]),
      unit: `一${g.unit}`,
      note: g.estimate ? "砍價後的行情（粗估）" : "砍價後的行情",
      asOf: "2026-11",
      sourceIds: ["wikivoyage-egypt"],
    },
  }));

const order = (n: Note) => {
  const i = shelves.indexOf(n.area as (typeof shelves)[number]);
  return i < 0 ? shelves.length : i;
};

/** All notes, with the souvenir collection filled out and sorted by shelf. */
export const allNotes: Note[] = [
  ...notes.filter((n) => n.regionId !== "souvenirs"),
  ...[...notes.filter((n) => n.regionId === "souvenirs"), ...made]
    .map((n, i) => ({ n, i }))
    .sort((a, b) => order(a.n) - order(b.n) || a.i - b.i)
    .map((x) => x.n),
];

/** Bargain goods you can practise for a 紀念品圖鑑 card. */
export const goodsForNote = (noteId: string) =>
  goods.filter((g) => souvenirNoteId(g) === noteId);

export const BARGAIN_PATH = "/place/cairo/market-bargain";
