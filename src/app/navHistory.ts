/** In-app back/forward: remembers the current screen plus at most MAX_BACK earlier ones. */
export const MAX_BACK = 3;

export interface NavHistory {
  entries: string[];
  index: number;
}

export const emptyHistory: NavHistory = { entries: [], index: -1 };

/** A new screen was opened: drop any forward entries, append, keep the last MAX_BACK + 1. */
export function visit(h: NavHistory, key: string): NavHistory {
  if (h.entries[h.index] === key) return h;
  const entries = [...h.entries.slice(0, h.index + 1), key].slice(-(MAX_BACK + 1));
  return { entries, index: entries.length - 1 };
}

/** Move by -1 (back) or +1 (forward); unchanged if there is nothing there. */
export function step(h: NavHistory, dir: -1 | 1): NavHistory {
  const index = h.index + dir;
  if (index < 0 || index >= h.entries.length) return h;
  return { ...h, index };
}

/** A location change we didn't start (e.g. the phone's back gesture): match a neighbour if possible. */
export function sync(h: NavHistory, key: string): NavHistory {
  if (h.entries[h.index] === key) return h;
  if (h.entries[h.index - 1] === key) return step(h, -1);
  if (h.entries[h.index + 1] === key) return step(h, 1);
  return visit(h, key);
}
