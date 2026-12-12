import { useSyncExternalStore } from 'react';
import { del, get, set } from 'idb-keyval';
import { db } from './store';

/** The traveller's own memory for a recap stop. Text and photo are both optional: missing = use the default. */
export interface RecapEntry {
  text?: string;
  photo?: Blob;
}

type RecapState = Record<string, RecapEntry>;

const KEY = 'recap-v1';
let state: RecapState = {};
const urls = new Map<Blob, string>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

let loaded = false;
const ready: Promise<void> =
  typeof indexedDB === 'undefined'
    ? Promise.resolve()
    : get<RecapState>(KEY, db())
        .then((v) => {
          if (v) state = { ...v, ...state };
          loaded = true;
          emit();
        })
        .catch(() => undefined);

function save() {
  if (typeof indexedDB === 'undefined') return;
  void ready.then(() => (Object.keys(state).length ? set(KEY, state, db()) : del(KEY, db()))).catch(() => undefined);
}

export function useRecap(): RecapState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export const recapLoaded = () => loaded;

export function photoUrl(b: Blob | undefined): string | undefined {
  if (!b) return undefined;
  let u = urls.get(b);
  if (!u) {
    u = URL.createObjectURL(b);
    urls.set(b, u);
  }
  return u;
}

export function setRecap(stopId: string, patch: RecapEntry) {
  const next = { ...state[stopId], ...patch };
  if (!next.text) delete next.text;
  if (!next.photo) delete next.photo;
  state = { ...state };
  if (Object.keys(next).length) state[stopId] = next;
  else delete state[stopId];
  emit();
  save();
}

export function resetRecap(stopId: string) {
  if (!state[stopId]) return;
  state = { ...state };
  delete state[stopId];
  emit();
  save();
}

/** Shrinks a camera photo to at most `max` px on the long side, as JPEG, so IndexedDB stays small. */
export async function shrinkPhoto(file: Blob, max = 1280): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k);
    const h = Math.round(bmp.height * k);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    return out ?? file;
  } catch {
    return file;
  }
}
