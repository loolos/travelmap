/** 字體大小 小/中/大. 小 is the original size; stored per device. */
export type FontSize = 's' | 'm' | 'l';
export const FONT_SIZES: { id: FontSize; label: string }[] = [
  { id: 's', label: '小' },
  { id: 'm', label: '中' },
  { id: 'l', label: '大' },
];
const KEY = 'fontSize';

export function getFontSize(): FontSize {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'm' || v === 'l') return v;
  } catch {
    /* storage blocked */
  }
  return 's';
}

export function applyFontSize(fs: FontSize) {
  if (fs === 's') delete document.documentElement.dataset.fs;
  else document.documentElement.dataset.fs = fs;
}

export function setFontSize(fs: FontSize) {
  applyFontSize(fs);
  try {
    localStorage.setItem(KEY, fs);
  } catch {
    /* storage blocked */
  }
}
