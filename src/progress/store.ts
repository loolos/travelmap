import { useSyncExternalStore } from 'react';
import { createStore, get, set } from 'idb-keyval';
import type { Place } from '../data/schema';

export interface Progress {
  opened: Record<string, number>;
  visited: Record<string, number>;
  /** findItemId -> timestamp */
  found: Record<string, number>;
  /** deityId -> place ids where it was spotted */
  deities: Record<string, string[]>;
  activities: Record<string, number>;
  /** glyphId -> when it was first spotted on a wall */
  glyphs: Record<string, number>;
}

const empty = (): Progress => ({ opened: {}, visited: {}, found: {}, deities: {}, activities: {}, glyphs: {} });
const KEY = 'progress-v1';

let idb: ReturnType<typeof createStore> | null = null;
export const db = () => (idb ??= createStore('travelmap', 'state'));

let state: Progress = empty();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

let dirty = false;
export const loaded: Promise<void> =
  typeof indexedDB === 'undefined'
    ? Promise.resolve()
    : get<Progress>(KEY, db())
        .then((v) => {
          if (!v) return;
          // Merge: anything changed before loading finished wins over the stored copy.
          const stored = { ...empty(), ...v };
          state = dirty
            ? {
                opened: { ...stored.opened, ...state.opened },
                visited: { ...stored.visited, ...state.visited },
                found: { ...stored.found, ...state.found },
                deities: { ...stored.deities, ...state.deities },
                activities: { ...stored.activities, ...state.activities },
                glyphs: { ...stored.glyphs, ...state.glyphs },
              }
            : stored;
          emit();
        })
        .catch(() => undefined);

let writing = Promise.resolve();
function persist() {
  if (typeof indexedDB === 'undefined') return;
  // Never write before the stored copy has been read, or it would be overwritten.
  writing = writing
    .then(() => loaded)
    .then(() => set(KEY, state, db()))
    .catch(() => undefined);
}

function update(fn: (p: Progress) => Progress) {
  dirty = true;
  state = fn(state);
  emit();
  persist();
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export const getProgress = () => state;

export function markOpened(placeId: string) {
  if (state.opened[placeId]) return;
  update((p) => ({ ...p, opened: { ...p.opened, [placeId]: Date.now() } }));
}

export function toggleVisited(placeId: string) {
  update((p) => {
    const visited = { ...p.visited };
    if (visited[placeId]) delete visited[placeId];
    else visited[placeId] = Date.now();
    return { ...p, visited };
  });
}

export function toggleFound(place: Place, itemId: string) {
  const item = place.findItems.find((f) => f.id === itemId);
  if (!item) return;
  update((p) => {
    const found = { ...p.found };
    const deities = { ...p.deities };
    if (found[itemId]) {
      delete found[itemId];
    } else {
      found[itemId] = Date.now();
      // Spotting a deity collects it (unchecking never un-collects).
      if (item.deityId) {
        const at = deities[item.deityId] ?? [];
        if (!at.includes(place.id)) deities[item.deityId] = [...at, place.id];
      }
    }
    return { ...p, found, deities };
  });
}

export function toggleGlyph(glyphId: string) {
  update((p) => {
    const glyphs = { ...p.glyphs };
    if (glyphs[glyphId]) delete glyphs[glyphId];
    else glyphs[glyphId] = Date.now();
    return { ...p, glyphs };
  });
}

export function markActivityDone(activityId: string) {
  if (state.activities[activityId]) return;
  update((p) => ({ ...p, activities: { ...p.activities, [activityId]: Date.now() } }));
}

export function resetAll() {
  update(() => empty());
}

/** A place lights up on the map once all of its find items are checked. */
export function isLit(place: Place, p: Progress): boolean {
  return place.findItems.length > 0 && place.findItems.every((f) => !!p.found[f.id]);
}

export function foundCount(place: Place, p: Progress): number {
  return place.findItems.filter((f) => !!p.found[f.id]).length;
}
