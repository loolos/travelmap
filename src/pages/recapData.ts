import { placeById } from "../data/content";
import type { Place } from "../data/schema";
import type { Progress } from "../progress/store";

/** One stop of the 旅程回顧 route: a region of the trip. Order = trip order, no dates. */
export interface RecapStop {
  id: string;
  name: string;
  icon: string;
  /** Itinerary places of this stop, in a plausible visiting order; the route line passes through each. */
  placeIds: string[];
  /** Default one-line memory (editable by the user). */
  memory: string;
  /** Default representative photo. */
  assetId: string;
  /** Place where the stop's dot sits on the whole-trip map. */
  anchorId: string;
  /** Screen offset (px) on the whole-trip map so Giza and Cairo don't overlap. */
  nudge?: [number, number];
}

export const MEMORY_MAX = 40;

export const recapStops: RecapStop[] = [
  {
    id: "giza",
    name: "吉薩",
    icon: "🔺",
    placeIds: [
      "gem",
      "giza-khufu",
      "giza-khafre",
      "giza-menkaure",
      "giza-sphinx",
      "saqqara",
    ],
    memory: "站在金字塔腳下，才知道它有多大。",
    assetId: "khufu-hero",
    anchorId: "giza-khufu",
    nudge: [-9, 8],
  },
  {
    id: "western-desert",
    name: "西部沙漠",
    icon: "🏜️",
    placeIds: [
      "bahariya",
      "black-desert",
      "crystal-mountain",
      "white-desert",
      "desert-camp",
    ],
    memory: "白沙漠的奇岩，和滿天的星星。",
    assetId: "white-desert-hero",
    anchorId: "white-desert",
  },
  {
    id: "aswan-nile",
    name: "亞斯文與尼羅河",
    icon: "⛵",
    placeIds: [
      "aswan",
      "aswan-high-dam",
      "abu-simbel",
      "felucca",
      "kom-ombo",
      "crocodile-museum",
      "edfu",
      "esna-lock",
    ],
    memory: "坐著三角帆船，看尼羅河上的夕陽。",
    assetId: "felucca-hero",
    anchorId: "aswan",
  },
  {
    id: "luxor",
    name: "路克索",
    icon: "🏛️",
    placeIds: [
      "luxor",
      "karnak",
      "luxor-temple",
      "colossi-of-memnon",
      "valley-of-the-kings",
      "tutankhamun-tomb",
    ],
    memory: "卡納克的巨柱，抬頭望不到頂。",
    assetId: "karnak-hero",
    anchorId: "luxor",
  },
  {
    id: "red-sea",
    name: "紅海",
    icon: "🪸",
    placeIds: ["hurghada"],
    memory: "紅海的海水，藍得不像真的。",
    assetId: "hurghada-hero",
    anchorId: "hurghada",
  },
  {
    id: "cairo",
    name: "開羅",
    icon: "🕌",
    placeIds: [
      "egyptian-museum",
      "nmec",
      "coptic-cairo",
      "hanging-church",
      "coptic-museum",
      "citadel",
      "muhammad-ali-mosque",
      "cairo",
    ],
    memory: "從城堡上望出去，整座開羅都在腳下。",
    assetId: "citadel-hero",
    anchorId: "citadel",
    nudge: [9, -9],
  },
];

export const stopPlaces = (s: RecapStop): Place[] =>
  s.placeIds.map((id) => placeById.get(id)!);

/** Every place of the route in order, with the stop it belongs to. */
export const routePlaces = recapStops.flatMap((s) =>
  stopPlaces(s).map((p) => ({ stop: s, place: p })),
);

/** Key under which the traveller's own memory for a place is stored (stop ids use the bare id). */
export const placeKey = (placeId: string) => `p:${placeId}`;

export const lonLat = (p: Place): [number, number] => [
  p.coordinates.lon,
  p.coordinates.lat,
];

/** Great-circle distance in km. */
export function km(a: Place, b: Place): number {
  const r = Math.PI / 180;
  const [lo1, la1] = lonLat(a).map((v) => v * r);
  const [lo2, la2] = lonLat(b).map((v) => v * r);
  const h =
    Math.sin((la2 - la1) / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Straight-line km along the route: from the previous stop's last place through this stop's places. */
export function stopKm(i: number): number {
  const ps = stopPlaces(recapStops[i]);
  const prev = i > 0 ? stopPlaces(recapStops[i - 1]).at(-1) : undefined;
  const pts = prev ? [prev, ...ps] : ps;
  return pts.slice(1).reduce((sum, p, j) => sum + km(pts[j], p), 0);
}

export const totalKm = () =>
  recapStops.reduce((sum, _, i) => sum + stopKm(i), 0);

export interface RecapStats {
  places: number;
  visited: number;
  findTotal: number;
  found: number;
  activities: number;
  deities: number;
}

/** What the traveller ticked off at these places (from the 探索日誌 progress). */
export function statsFor(ps: Place[], p: Progress): RecapStats {
  const ids = new Set(ps.map((x) => x.id));
  return {
    places: ps.length,
    visited: ps.filter((x) => p.visited[x.id]).length,
    findTotal: ps.reduce((n, x) => n + x.findItems.length, 0),
    found: ps.reduce(
      (n, x) => n + x.findItems.filter((f) => p.found[f.id]).length,
      0,
    ),
    activities: ps.reduce(
      (n, x) => n + x.activityIds.filter((a) => p.activities[a]).length,
      0,
    ),
    deities: Object.values(p.deities).filter((at) =>
      at.some((id) => ids.has(id)),
    ).length,
  };
}
