import { describe, expect, it } from 'vitest';
import { builtinRates, convert, fetchRates, formatAmount, loadCached, parseAmount, saveCached } from './currency';
import { buildNavIndex, matches } from '../../app/navIndex';

const json = (body: unknown, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response);

describe('currency converter', () => {
  it('converts through USD', () => {
    const r = { ...builtinRates, perUsd: { USD: 1, TWD: 32, EGP: 48 } };
    expect(convert(10, 'USD', 'EGP', r)).toBe(480);
    expect(convert(320, 'TWD', 'USD', r)).toBe(10);
    expect(convert(48, 'EGP', 'TWD', r)).toBe(32);
  });
  it('parses typed amounts', () => {
    expect(parseAmount('1,250.5')).toBe(1250.5);
    expect(parseAmount('１２０')).toBe(120);
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(formatAmount(1234.56, 'TWD')).toBe('1,235');
    expect(formatAmount(3.456, 'USD')).toBe('3.46');
  });
  it('caches rates and ignores bad cache', () => {
    const store = new Map<string, string>();
    const s = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    expect(loadCached(s)).toBeNull();
    saveCached({ perUsd: { USD: 1, TWD: 30.5, EGP: 49 }, at: 1000, source: 'live' }, s);
    expect(loadCached(s)).toEqual({ perUsd: { USD: 1, TWD: 30.5, EGP: 49 }, at: 1000, source: 'cache' });
    store.set('fx-rates-v1', '{"perUsd":{"TWD":0}}');
    expect(loadCached(s)).toBeNull();
  });
  it('fetches from the first working source', async () => {
    const primary = await fetchRates(((url: string) =>
      url.includes('er-api')
        ? json({ result: 'success', time_last_update_unix: 1700000000, rates: { TWD: 31.2, EGP: 49.5 } })
        : json({}, false)) as typeof fetch);
    expect(primary).toEqual({ perUsd: { USD: 1, TWD: 31.2, EGP: 49.5 }, at: 1700000000000, source: 'live' });
    const backup = await fetchRates(((url: string) =>
      url.includes('er-api') ? Promise.reject(new Error('offline')) : json({ date: '2026-12-05', usd: { twd: 31, egp: 50 } })) as typeof fetch);
    expect(backup?.perUsd.EGP).toBe(50);
    expect(await fetchRates((() => Promise.reject(new Error('offline'))) as typeof fetch)).toBeNull();
  });
  it('is in the top menu', () => {
    const items = buildNavIndex().flatMap((g) => g.sections.flatMap((s) => s.items));
    expect(items.filter((i) => matches(i, '埃及鎊')).map((i) => i.id)).toContain('currency');
    expect(items.filter((i) => matches(i, '匯率')).map((i) => i.id)).toContain('currency');
  });
});
