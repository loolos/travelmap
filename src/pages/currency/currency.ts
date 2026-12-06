/** 匯率換算: TWD ↔ USD ↔ EGP. Rates are per 1 USD, refreshed whenever online and cached on this device. */

export type Code = 'TWD' | 'USD' | 'EGP';
export const codes: Code[] = ['TWD', 'USD', 'EGP'];

export const currencyInfo: Record<Code, { name: string; flag: string; symbol: string }> = {
  TWD: { name: '台幣', flag: '🇹🇼', symbol: 'NT$' },
  USD: { name: '美金', flag: '🇺🇸', symbol: 'US$' },
  EGP: { name: '埃及鎊', flag: '🇪🇬', symbol: 'E£' },
};

export type Rates = {
  /** Units of each currency per 1 USD. */
  perUsd: Record<Code, number>;
  /** When the source published these rates (ms since epoch). */
  at: number;
  source: 'live' | 'cache' | 'builtin';
};

/** Bundled fallback for a first offline launch: rough late-2026 rates. */
export const builtinRates: Rates = {
  perUsd: { USD: 1, TWD: 31, EGP: 50 },
  at: Date.UTC(2026, 11, 1),
  source: 'builtin',
};

export const STORAGE_KEY = 'fx-rates-v1';

const valid = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;

export function loadCached(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Rates | null {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Rates;
    if (!valid(r?.perUsd?.TWD) || !valid(r.perUsd.EGP) || !valid(r.at)) return null;
    return { perUsd: { USD: 1, TWD: r.perUsd.TWD, EGP: r.perUsd.EGP }, at: r.at, source: 'cache' };
  } catch {
    return null;
  }
}

export function saveCached(r: Rates, storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ perUsd: r.perUsd, at: r.at }));
  } catch {
    /* private mode: live rates last for this visit only */
  }
}

/** Free, keyless, CORS-enabled sources, tried in order. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped third-party JSON
type Json = any;
const sources: { url: string; parse: (j: Json) => Rates | null }[] = [
  {
    url: 'https://open.er-api.com/v6/latest/USD',
    parse: (j) =>
      j?.result === 'success' && valid(j.rates?.TWD) && valid(j.rates?.EGP)
        ? {
            perUsd: { USD: 1, TWD: j.rates.TWD, EGP: j.rates.EGP },
            at: valid(j.time_last_update_unix) ? j.time_last_update_unix * 1000 : Date.now(),
            source: 'live',
          }
        : null,
  },
  {
    url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    parse: (j) =>
      valid(j?.usd?.twd) && valid(j.usd.egp)
        ? {
            perUsd: { USD: 1, TWD: j.usd.twd, EGP: j.usd.egp },
            at: Date.parse(j.date) || Date.now(),
            source: 'live',
          }
        : null,
  },
];

export async function fetchRates(fetcher: typeof fetch = fetch): Promise<Rates | null> {
  for (const s of sources) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetcher(s.url, { cache: 'no-store', signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const r = s.parse(await res.json());
      if (r) return r;
    } catch {
      /* try the next source */
    }
  }
  return null;
}

export function convert(amount: number, from: Code, to: Code, r: Rates): number {
  return (amount / r.perUsd[from]) * r.perUsd[to];
}

/** Parse what was typed: allows thousands commas and full-width digits. */
export function parseAmount(s: string): number | null {
  const t = s
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[．。]/g, '.')
    .replace(/[,，\s]/g, '');
  if (t === '' || !/^\d*\.?\d*$/.test(t) || t === '.') return null;
  return Number(t);
}

export function formatAmount(n: number, code: Code): string {
  const digits = code === 'USD' ? 2 : n >= 100 ? 0 : n >= 1 ? 1 : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}
