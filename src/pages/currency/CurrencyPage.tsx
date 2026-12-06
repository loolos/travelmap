import { useEffect, useState } from 'react';
import {
  builtinRates,
  codes,
  convert,
  currencyInfo,
  fetchRates,
  formatAmount,
  loadCached,
  parseAmount,
  saveCached,
  type Code,
  type Rates,
} from './currency';
import styles from './CurrencyPage.module.css';

const fmtTime = (ms: number) =>
  new Date(ms).toLocaleString('zh-TW', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });

/** 匯率換算: type in any row, the other two follow. */
export function CurrencyPage() {
  const [rates, setRates] = useState<Rates>(() => loadCached() ?? builtinRates);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<Code>('EGP');
  const [text, setText] = useState('100');

  const refresh = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setFailed(true);
      return;
    }
    setLoading(true);
    const r = await fetchRates();
    setLoading(false);
    setFailed(!r);
    if (r) {
      saveCached(r);
      setRates(r);
    }
  };

  useEffect(() => {
    void refresh();
    const onOnline = () => void refresh();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  const amount = parseAmount(text);
  const valueFor = (c: Code) => (c === active ? text : amount == null ? '' : formatAmount(convert(amount, active, c, rates), c));

  const status = loading
    ? '更新中…'
    : rates.source === 'live'
      ? '✓ 最新'
      : rates.source === 'cache'
        ? failed ? '離線，用上次匯率' : '上次匯率'
        : '內建參考匯率';

  return (
    <div>
      <ul className={styles.rows}>
        {codes.map((c) => (
          <li key={c}>
            <label className={c === active ? `${styles.row} ${styles.on}` : styles.row}>
              <span className={styles.cur}>
                <span aria-hidden="true">{currencyInfo[c].flag}</span>
                <span>
                  <b>{currencyInfo[c].name}</b>
                  <small>{c}</small>
                </span>
              </span>
              <input
                className={styles.input}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={valueFor(c)}
                placeholder="0"
                onFocus={(e) => {
                  if (c !== active) {
                    setText(amount == null ? '' : valueFor(c).replace(/,/g, ''));
                    setActive(c);
                  }
                  e.currentTarget.select();
                }}
                onChange={(e) => {
                  setActive(c);
                  setText(e.target.value);
                }}
              />
            </label>
          </li>
        ))}
      </ul>
      <p className={styles.rate}>
        1 美金 ≈ {formatAmount(rates.perUsd.TWD, 'USD')} 台幣 ≈ {formatAmount(rates.perUsd.EGP, 'USD')} 埃及鎊
      </p>
      <p className={styles.meta}>
        <span>
          {status}
          {rates.source !== 'builtin' && <> · {fmtTime(rates.at)}</>}
        </span>
        <button type="button" className={styles.refresh} onClick={() => void refresh()} disabled={loading} aria-label="更新匯率">
          ↻
        </button>
      </p>
      <details className={styles.more}>
        <summary>說明</summary>
        <p>有網路時每次打開都會自動更新匯率，並存在這支手機上；離線時用上次存的匯率。時間是匯率來源公布的時間。</p>
        <p>這是市場中間價，換匯所、刷卡與小費實際的匯率會差一點。</p>
        <p>來源：open.er-api.com（備用：fawazahmed0 currency-api）</p>
      </details>
    </div>
  );
}
