import type { Country, CryptoCard } from '@/lib/types';
import { cards } from '@/lib/data/cards';
import { availabilityIn, type AvailabilityLevel } from '@/lib/availability';
import { DEFAULT_CALC, rankCards, type CardResult } from '@/lib/rewards';

export interface GuideRow extends CardResult {
  level: AvailabilityLevel;
}

export function availableIn(country: Country) {
  return cards.filter((card) => card.status !== 'closing' && availabilityIn(card, country) !== 'unavailable');
}

/** Cards available in a country, ranked by net yearly value at the given spend. */
export function countryGuide(country: Country, monthlySpendUsd = DEFAULT_CALC.monthlySpendUsd, spendCurrency = country.currency) {
  const available = availableIn(country);
  const level = (card: CryptoCard) => availabilityIn(card, country);
  const ranked: GuideRow[] = rankCards(available, { ...DEFAULT_CALC, monthlySpendUsd, spendCurrency, country }).map((r) => ({
    ...r,
    level: level(r.card),
  }));
  const rankedIds = new Set(ranked.map((r) => r.card.id));
  /** Available, but rewards need staking, VIP status or an invite, or no reward model at all. */
  const others = available.filter((c) => !rankedIds.has(c.id));
  const confirmed = available.filter((c) => level(c) === 'confirmed').length;
  return { available, ranked, others, confirmed, likely: available.length - confirmed, level };
}
