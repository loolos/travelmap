export interface ScreenNode<T> {
  item: T;
  x: number;
  y: number;
}
export interface Cluster<T> {
  members: ScreenNode<T>[];
  cx: number;
  cy: number;
}

/** Greedy screen-space clustering. Input order = priority (first item anchors its cluster). */
export function clusterNodes<T>(nodes: ScreenNode<T>[], radius: number): Cluster<T>[] {
  const clusters: (Cluster<T> & { ax: number; ay: number })[] = [];
  for (const n of nodes) {
    const c = clusters.find((c) => Math.hypot(c.ax - n.x, c.ay - n.y) < radius);
    if (c) c.members.push(n);
    else clusters.push({ members: [n], cx: n.x, cy: n.y, ax: n.x, ay: n.y });
  }
  for (const c of clusters) {
    c.cx = c.members.reduce((s, m) => s + m.x, 0) / c.members.length;
    c.cy = c.members.reduce((s, m) => s + m.y, 0) / c.members.length;
  }
  return clusters.map(({ members, cx, cy }) => ({ members, cx, cy }));
}

/** Positions for spreading a cluster's members in a ring around its centre. */
export function ringLayout(n: number, cx: number, cy: number): { x: number; y: number }[] {
  if (n === 1) return [{ x: cx, y: cy }];
  const r = 24 + n * 4;
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
}

export type LabelSide = 'right' | 'left' | 'below' | 'above';
export interface LabelNode {
  x: number;
  y: number;
  /** Label width in px (0 = no label, still an obstacle). */
  w: number;
  prefer: 'right' | 'left';
}
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const LABEL_GAP = 13;
const LABEL_H = 16;
const ICON_R = 9;

export function labelBox(n: { x: number; y: number; w: number }, side: LabelSide): Box {
  switch (side) {
    case 'right':
      return { x0: n.x + LABEL_GAP, y0: n.y - LABEL_H / 2, x1: n.x + LABEL_GAP + n.w, y1: n.y + LABEL_H / 2 };
    case 'left':
      return { x0: n.x - LABEL_GAP - n.w, y0: n.y - LABEL_H / 2, x1: n.x - LABEL_GAP, y1: n.y + LABEL_H / 2 };
    case 'below':
      return { x0: n.x - n.w / 2, y0: n.y + 11, x1: n.x + n.w / 2, y1: n.y + 11 + LABEL_H };
    case 'above':
      return { x0: n.x - n.w / 2, y0: n.y - 11 - LABEL_H, x1: n.x + n.w / 2, y1: n.y - 11 };
  }
}

const hit = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/**
 * Greedy label placement: each label takes the first side (preferred, opposite, below, above)
 * that overlaps no node icon and no earlier label and stays inside the view width; if none is free,
 * the side with the least overlap. Input order = priority.
 */
export function placeLabels(nodes: LabelNode[], viewW = Infinity): LabelSide[] {
  const icons = nodes.map((n) => ({ x0: n.x - ICON_R, y0: n.y - ICON_R, x1: n.x + ICON_R, y1: n.y + ICON_R }));
  const placed: Box[] = [];
  return nodes.map((n, i) => {
    const opts: LabelSide[] = [n.prefer, n.prefer === 'right' ? 'left' : 'right', 'below', 'above'];
    if (n.w <= 0) return n.prefer;
    // Overlap cost of a side: 0 when free; otherwise the overlapped area (a label cut off at the screen edge counts double).
    const cost = (s: LabelSide) => {
      const b = labelBox(n, s);
      const clipped = Number.isFinite(viewW) ? Math.max(0, 2 - b.x0) + Math.max(0, b.x1 - (viewW - 2)) : 0;
      const others = [...placed, ...icons.filter((_, j) => j !== i)];
      return clipped * LABEL_H * 2 + others.reduce((sum, o) => sum + (hit(o, b) ? (Math.min(o.x1, b.x1) - Math.max(o.x0, b.x0)) * (Math.min(o.y1, b.y1) - Math.max(o.y0, b.y0)) : 0), 0);
    };
    const costs = opts.map(cost);
    const side = opts[costs.indexOf(Math.min(...costs))];
    placed.push(labelBox(n, side));
    return side;
  });
}
