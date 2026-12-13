import type { CryptoCard } from '@/lib/types';
import { editorsPicks, getCard } from '@/lib/data/cards';
import { countries } from '@/lib/data/countries';
import { availabilityIn } from '@/lib/availability';

const EXTRA_PAIRS: [string, string][] = [
  ['kripicard', 'solcard'],
  ['kripicard', 'xapo-bank-card'],
  ['solcard', 'xapo-bank-card'],
  ['kripicard', 'tapx-card'],
  ['bybit-card', 'binance-card'],
  ['okx-card', 'bybit-card'],
  ['okx-card', 'binance-card'],
  ['kraken-card', 'okx-card'],
  ['gate-card', 'bybit-card'],
  ['cdc-visa', 'coinbase-card'],
  ['cdc-visa', 'etherfi-card'],
  ['nexo-card', 'cdc-visa'],
  ['kast-card', 'etherfi-card'],
  ['kast-card', 'ethena-pay'],
  ['redotpay-card', 'kast-card'],
  ['redotpay-card', 'bitgetwallet-card'],
  ['wirex-card', 'coca-card'],
  ['tangem-pay', 'etherfi-card'],
  ['tria-card', 'etherfi-card'],
  ['plasma-one', 'etherfi-card'],
  ['hyperbeat-card', 'etherfi-card'],
  ['avici-card', 'exa-card'],
  ['jupiter-card', 'solcard'],
  ['phantom-card', 'jupiter-card'],
  ['venmo-card', 'gemini-card'],
  ['fold-card', 'coinbase-one-card'],
  ['deblock-card', 'bitpanda-card'],
  ['bitrefill-card', 'deblock-card'],
  ['bitrefill-card', 'bleap-card'],
];

export const pairSlug = (a: string, b: string) => `${a}-vs-${b}`;
const pairKey = (a: string, b: string) => [a, b].sort().join('|');

/** Countries where both cards can be used. */
export const sharedCountries = (a: CryptoCard, b: CryptoCard) =>
  countries.filter((c) => availabilityIn(a, c) !== 'unavailable' && availabilityIn(b, c) !== 'unavailable');

export const popularPairs: [string, string][] = (() => {
  const seen = new Set<string>();
  const out: [string, string][] = [];
  const add = (a: string, b: string) => {
    const ca = getCard(a);
    const cb = getCard(b);
    if (!ca || !cb || a === b || seen.has(pairKey(a, b))) return;
    if (sharedCountries(ca, cb).length === 0) return;
    seen.add(pairKey(a, b));
    out.push([a, b]);
  };
  for (let i = 0; i < editorsPicks.length; i++) {
    for (let j = i + 1; j < editorsPicks.length; j++) add(editorsPicks[i].id, editorsPicks[j].id);
  }
  for (const [a, b] of EXTRA_PAIRS) add(a, b);
  return out;
})();

const popularIndex = new Map(popularPairs.map(([a, b]) => [pairKey(a, b), pairSlug(a, b)]));

export function canonicalPairSlug(a: string, b: string) {
  const [first, second] = [a, b].sort();
  return popularIndex.get(pairKey(a, b)) ?? pairSlug(first, second);
}

export function parsePair(slug: string): [CryptoCard, CryptoCard] | null {
  const parts = slug.split('-vs-');
  if (parts.length !== 2) return null;
  const a = getCard(parts[0]);
  const b = getCard(parts[1]);
  if (!a || !b || a.id === b.id) return null;
  return [a, b];
}

export const pairsFor = (cardId: string) => popularPairs.filter(([a, b]) => a === cardId || b === cardId);
