import { placeById } from '../data/content';

/** One stop of the 旅程回顧 route: a region of the trip, drawn at its anchor place. Order = trip order, no dates. */
export interface RecapStop {
  id: string;
  name: string;
  icon: string;
  /** Place whose coordinates mark the stop and whose page 「看景點」 opens. */
  anchorId: string;
  /** Places the line passes on the way to the next stop (e.g. the Nile cruise). */
  via: string[];
  /** Default one-line memory (editable by the user). */
  memory: string;
  /** Default representative photo. */
  assetId: string;
  /** Screen offset (px) so stops that sit close together (Giza / Cairo) don't overlap. */
  nudge?: [number, number];
}

export const MEMORY_MAX = 40;

export const recapStops: RecapStop[] = [
  { id: 'giza', name: '吉薩', icon: '🔺', anchorId: 'giza-khufu', via: [], memory: '站在金字塔腳下，才知道它有多大。', assetId: 'khufu-hero', nudge: [-9, 8] },
  { id: 'western-desert', name: '西部沙漠', icon: '🏜️', anchorId: 'white-desert', via: [], memory: '白沙漠的奇岩，和滿天的星星。', assetId: 'white-desert-hero' },
  {
    id: 'aswan-nile',
    name: '亞斯文與尼羅河',
    icon: '⛵',
    anchorId: 'aswan',
    via: ['kom-ombo', 'edfu', 'esna-lock'],
    memory: '坐著三角帆船，看尼羅河上的夕陽。',
    assetId: 'felucca-hero',
  },
  { id: 'luxor', name: '路克索', icon: '🏛️', anchorId: 'luxor', via: [], memory: '卡納克的巨柱，抬頭望不到頂。', assetId: 'karnak-hero' },
  { id: 'red-sea', name: '紅海', icon: '🪸', anchorId: 'hurghada', via: [], memory: '紅海的海水，藍得不像真的。', assetId: 'hurghada-hero' },
  { id: 'cairo', name: '開羅', icon: '🕌', anchorId: 'citadel', via: [], memory: '從城堡上望出去，整座開羅都在腳下。', assetId: 'citadel-hero', nudge: [9, -9] },
];

type XY = [number, number];

/** The route as screen points (stop anchors with their nudge, plus the via places between them). */
export function routeXY(project: (lonLat: XY) => XY, stops = recapStops): { route: XY[]; dots: XY[] } {
  const at = (id: string): XY => {
    const c = placeById.get(id)!.coordinates;
    return project([c.lon, c.lat]);
  };
  const dots = stops.map((s): XY => {
    const [x, y] = at(s.anchorId);
    return [x + (s.nudge?.[0] ?? 0), y + (s.nudge?.[1] ?? 0)];
  });
  const route = stops.flatMap((s, i) => [dots[i], ...(i < stops.length - 1 ? s.via.map(at) : [])]);
  return { route, dots };
}
