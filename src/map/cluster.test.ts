import { describe, expect, it } from 'vitest';
import { clusterNodes, labelBox, placeLabels, ringLayout } from './cluster';

describe('clusterNodes', () => {
  it('groups nearby nodes and keeps distant ones apart', () => {
    const c = clusterNodes(
      [
        { item: 'a', x: 0, y: 0 },
        { item: 'b', x: 5, y: 5 },
        { item: 'c', x: 100, y: 0 },
      ],
      20,
    );
    expect(c).toHaveLength(2);
    expect(c[0].members.map((m) => m.item)).toEqual(['a', 'b']);
    expect(c[0].cx).toBe(2.5);
  });
  it('ring layout spreads members without overlap', () => {
    const pts = ringLayout(5, 0, 0);
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        expect(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)).toBeGreaterThan(20);
  });
});

describe('placeLabels', () => {
  it('keeps the preferred side when free and moves a label that would collide', () => {
    const sides = placeLabels([
      { x: 0, y: 0, w: 60, prefer: 'right' },
      // a node right next to the first: each preferred side would run over the other's icon
      { x: 40, y: 0, w: 60, prefer: 'left' },
    ]);
    expect(sides).toEqual(['left', 'right']);
  });
  it('never overlaps two labels when a free side exists', () => {
    const nodes = ringLayout(7, 0, 0).map((p) => ({ ...p, w: 75, prefer: (p.x < -1 ? 'left' : 'right') as 'left' | 'right' }));
    const sides = placeLabels(nodes);
    const boxes = nodes.map((n, i) => labelBox(n, sides[i]));
    let overlaps = 0;
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        if (boxes[i].x0 < boxes[j].x1 && boxes[j].x0 < boxes[i].x1 && boxes[i].y0 < boxes[j].y1 && boxes[j].y0 < boxes[i].y1) overlaps++;
    expect(overlaps).toBe(0);
  });
});
