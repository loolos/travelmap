/**
 * 「水壩調度」教學模型。數字依多年平均約略估算，只為示意，不是實際水文資料。
 * 單位：億立方公尺（億 m³）。
 * 每月：湖水 = 上月 + 流入 − 放水 − 蒸發。湖水低於死水位就放不出水；超過容量只能溢流。
 */

/** Natural Nile flow at Aswan in an ordinary year, Jan–Dec (億 m³, ≈840 a year). */
export const NATURAL = [43, 31, 27, 22, 19, 20, 64, 192, 202, 118, 60, 42] as const;
/** Downstream need per month (irrigation + cities), Jan–Dec. Sums to 555, Egypt's share. */
export const NEED = [28, 38, 44, 48, 54, 62, 66, 58, 46, 43, 38, 30] as const;
export const NEED_TOTAL = 555;
/** Evaporation from the lake surface at the usual level, Jan–Dec (≈100 a year). */
export const EVAP = [5, 5, 7, 9, 11, 11, 11, 10, 9, 8, 7, 7] as const;
/** Share of the natural flow that reaches the lake (the rest is used upstream in Sudan). */
export const TO_LAKE = 655 / 840;
/** The four-year scenario: one ordinary year, then three drought years. */
export const YEARS = [
  { label: '一般年', factor: 1 },
  { label: '乾旱年', factor: 0.6 },
  { label: '乾旱年', factor: 0.6 },
  { label: '乾旱年', factor: 0.6 },
] as const;
export const CAPACITY = 1620;
/** Below this the water is under the outlets (and silt): it cannot be released. */
export const DEAD = 316;
export const START_STORAGE = 1300;
/** Annual release slider range. */
export const RELEASE_MIN = 400;
export const RELEASE_MAX = 800;
/** Before the dam: monthly flow above this spills over the fields; below LOW the river runs thin. */
export const NATURAL_FLOOD = 60;
export const NATURAL_LOW = 25;

export type Status = 'flood' | 'low' | 'normal' | 'steady' | 'short' | 'empty' | 'waste' | 'spill';

export interface Month {
  /** 0-based index in the whole run. */
  i: number;
  year: number;
  month: number;
  /** Natural river flow this month (before Sudan's share). */
  natural: number;
  /** Water arriving at the lake (with dam) or at Aswan (without). */
  inflow: number;
  /** Water sent downstream. */
  outflow: number;
  need: number;
  /** Lake storage at the end of the month (0 without a dam). */
  storage: number;
  evaporated: number;
  spilled: number;
  status: Status;
}

export interface DamResult {
  months: Month[];
  shortMonths: number;
  floodMonths: number;
  minStorage: number;
  evaporated: number;
  wasted: number;
  verdict: 'ok' | 'empty' | 'short' | 'waste' | 'natural';
}

export function season(month: number): '氾濫季' | '生長季' | '收穫季' {
  // Ancient seasons, roughly: Akhet Jul–Oct, Peret Nov–Feb, Shemu Mar–Jun.
  if (month >= 6 && month <= 9) return '氾濫季';
  if (month >= 10 || month <= 1) return '生長季';
  return '收穫季';
}

/** Run the four years with a given annual release, or with no dam at all. */
export function simulateDam(annualRelease: number, withDam = true): DamResult {
  let storage = withDam ? START_STORAGE : 0;
  let evaporated = 0;
  let wasted = 0;
  const months: Month[] = [];
  YEARS.forEach((y, year) => {
    NATURAL.forEach((n, month) => {
      const natural = n * y.factor;
      const need = NEED[month];
      if (!withDam) {
        const status: Status = natural > NATURAL_FLOOD ? 'flood' : natural < NATURAL_LOW ? 'low' : 'normal';
        months.push({ i: months.length, year, month, natural, inflow: natural, outflow: natural, need, storage: 0, evaporated: 0, spilled: 0, status });
        return;
      }
      const inflow = natural * TO_LAKE;
      const evap = EVAP[month] * (storage / START_STORAGE);
      evaporated += evap;
      storage += inflow - evap;
      const planned = (NEED[month] / NEED_TOTAL) * annualRelease;
      const available = Math.max(0, storage - DEAD);
      let outflow = Math.min(planned, available);
      storage -= outflow;
      let spilled = 0;
      if (storage > CAPACITY) {
        spilled = storage - CAPACITY;
        outflow += spilled;
        storage = CAPACITY;
      }
      if (outflow > need) wasted += outflow - need;
      let status: Status;
      if (spilled > 0) status = 'spill';
      else if (outflow < planned - 1e-9 && outflow < need * 0.9) status = 'empty';
      else if (outflow < need * 0.9) status = 'short';
      else if (outflow > need * 1.15) status = 'waste';
      else status = 'steady';
      months.push({ i: months.length, year, month, natural, inflow, outflow, need, storage, evaporated: evap, spilled, status });
    });
  });
  const shortMonths = months.filter((m) => m.status === 'short' || m.status === 'empty' || m.status === 'low').length;
  const floodMonths = months.filter((m) => m.status === 'flood' || m.status === 'spill').length;
  const minStorage = withDam ? Math.min(...months.map((m) => m.storage)) : 0;
  const verdict: DamResult['verdict'] = !withDam
    ? 'natural'
    : months.some((m) => m.status === 'empty')
      ? 'empty'
      : months.some((m) => m.status === 'short')
        ? 'short'
        : wasted > 200
          ? 'waste'
          : 'ok';
  return { months, shortMonths, floodMonths, minStorage, evaporated, wasted, verdict };
}
