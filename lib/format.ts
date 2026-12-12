const moneyFormatters = new Map<string, Intl.NumberFormat>();

export function formatMoney(amount: number, currency = 'USD', maximumFractionDigits?: number) {
  const digits = maximumFractionDigits ?? (Math.abs(amount) >= 100 ? 0 : 2);
  const key = `${currency}:${digits}`;
  let formatter = moneyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: digits,
      minimumFractionDigits: 0,
    });
    moneyFormatters.set(key, formatter);
  }
  return formatter.format(amount);
}

export const formatPct = (value: number, digits = 2) =>
  `${Number(value.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits })}%`;

export function formatDate(iso: string, style: 'long' | 'short' = 'long') {
  const date = new Date(iso.length === 7 ? `${iso}-01T00:00:00Z` : `${iso.slice(0, 10)}T00:00:00Z`);
  if (iso.length === 7) {
    return date.toLocaleDateString('en-US', { month: style === 'long' ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' });
  }
  return date.toLocaleDateString('en-US', {
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export const plural = (count: number, word: string, pluralWord = `${word}s`) => `${count} ${count === 1 ? word : pluralWord}`;

/** Rounds to two significant digits, e.g. 138,855 → 140,000. */
export const niceRound = (x: number) => {
  if (x <= 0) return 0;
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1);
  return Math.round(x / magnitude) * magnitude;
};
